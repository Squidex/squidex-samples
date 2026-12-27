package com.squidex.api;

import com.squidex.api.core.ApiException;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertThrows;

public class AuthTests extends TestBase {
    @Test()
    public void should_fail_with_invalid_client_secret() {
        SquidexClientBuilder builder = Utils.getClient().builder();

        SquidexClient client = SquidexClient.builder()
                .trustAllCerts(true)
                .appName(builder.appName())
                .clientId(builder.clientId())
                .clientSecret("invalid-secret")
                .url(builder.url())
                .build();

        // Without a valid token, the request must fail instead of retrying forever.
        assertThrows(ApiException.class, () -> client.apps().getClients().execute());
    }
}
