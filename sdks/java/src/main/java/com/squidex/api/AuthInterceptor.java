package com.squidex.api;

import com.google.gson.Gson;

import org.jetbrains.annotations.NotNull;

import java.io.IOException;
import java.util.Objects;

import okhttp3.FormBody;
import okhttp3.HttpUrl;
import okhttp3.Interceptor;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

public final class AuthInterceptor implements Interceptor {
    private final Gson gson = new Gson();
    private final String url;
    private final String clientId;
    private final String clientSecret;
    private final TokenStore tokenStore;
    private final OkHttpClient httpClient;

    public AuthInterceptor(OkHttpClient httpClient, String url, String clientId, String clientSecret, TokenStore tokenStore) {
        this.httpClient = httpClient;
        this.url = url;
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.tokenStore = tokenStore;
    }

    @NotNull
    @Override
    public Response intercept(@NotNull Chain chain) throws IOException {
        return intercept(chain, true);
    }

    private Response intercept(Chain chain, boolean retry) throws IOException {
        Request originalRequest = chain.request();

        AccessToken token = this.tokenStore.get();
        if (token != null && token.isExpired()) {
            // The token has been expired, therefore also remove it from the store for other calls.
            token = null;
            this.tokenStore.clear();
        }

        if (token == null) {
            token = acquireToken();
            this.tokenStore.set(token);
        }

        Request requestWithHeader = originalRequest.newBuilder()
            .header("Authorization", String.format("Bearer %s", token.getAccessToken()))
            .build();

        Response response = chain.proceed(requestWithHeader);
        if (response.code() == 401) {
            this.tokenStore.clear();

            // Retry only once, otherwise a permanent 401 causes an endless loop of requests.
            if (retry) {
                response.close();
                return intercept(chain, false);
            }
        }

        return response;
    }

    private AccessToken acquireToken() throws IOException {
        RequestBody formBody = new FormBody.Builder()
            .add("grant_type", "client_credentials")
            .add("client_id", this.clientId)
            .add("client_secret", this.clientSecret)
            .add("scope", "squidex-api")
            .build();

        HttpUrl tokenUrl = Objects.requireNonNull(HttpUrl.parse(url))
            .newBuilder()
            .addPathSegments("identity-server/connect/token")
            .build();

        Request tokenRequest = new Request.Builder()
            .url(tokenUrl.url())
            .post(formBody)
            .build();

        AccessToken token;
        try (Response response = this.httpClient.newCall(tokenRequest).execute()) {
            String body = response.body() != null ? response.body().string() : "";
            if (!response.isSuccessful()) {
                throw new IOException(String.format("Failed to retrieve access token for client '%s', got HTTP %d and error %s.", this.clientId, response.code(), body));
            }

            AccessTokenResponse tokenResponse = gson.fromJson(body, AccessTokenResponse.class);
            if (tokenResponse == null || tokenResponse.getAccessToken() == null) {
                throw new IOException(String.format("Failed to retrieve access token for client '%s', response has no access token.", this.clientId));
            }

            token = tokenResponse.toToken();
        }

        return token;
    }
}