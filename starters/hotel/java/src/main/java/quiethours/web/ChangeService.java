package quiethours.web;

import com.google.gson.JsonParser;
import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse.BodyHandlers;
import java.net.http.WebSocket;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.CompletionStage;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import quiethours.SquidexProperties;

/** Sends an event for every content that has been changed in Squidex, also for drafts. */
@Service
class ChangeService {
    private static final Logger LOGGER = LoggerFactory.getLogger(ChangeService.class);

    private final HttpClient http = HttpClient.newHttpClient();
    private final Set<SseEmitter> emitters = ConcurrentHashMap.newKeySet();
    private final SquidexProperties squidex;

    ChangeService(SquidexProperties squidex) {
        this.squidex = squidex;
    }

    SseEmitter subscribe() {
        // The connection is open as long as the browser shows the preview.
        SseEmitter emitter = new SseEmitter(0L);

        emitters.add(emitter);
        emitter.onCompletion(() -> emitters.remove(emitter));

        send(emitter, "connected", "");

        // The browser connects again when the connection is closed and we use a new token.
        getToken()
                .thenCompose(token -> connect(token, new Listener(emitter)))
                .thenAccept(socket -> emitter.onCompletion(() -> {
                    emitters.remove(emitter);
                    socket.abort();
                }))
                .exceptionally(error -> {
                    LOGGER.warn("Cannot connect to Squidex for the live preview.", error);
                    emitter.complete();
                    return null;
                });

        return emitter;
    }

    /** Proxies close connections without traffic, and this detects whether the browser is still there. */
    @Scheduled(fixedRate = 25_000)
    void ping() {
        emitters.forEach(x -> send(x, "ping", ""));
    }

    private static void send(SseEmitter emitter, String name, String data) {
        try {
            emitter.send(SseEmitter.event().name(name).data(data));
        } catch (IOException | IllegalStateException ex) {
            // The browser has closed the connection.
            emitter.complete();
        }
    }

    private CompletionStage<WebSocket> connect(String token, Listener listener) {
        String url = squidex.url().replaceFirst("http", "ws") + "/api/content/" + squidex.appName() + "/graphql";

        return http.newWebSocketBuilder()
                .header("Authorization", "Bearer " + token)
                .subprotocols("graphql-transport-ws")
                .buildAsync(URI.create(url), listener);
    }

    /** The SDK has no support for subscriptions, therefore we need our own token. */
    private CompletionStage<String> getToken() {
        Map<String, String> form = Map.of(
                "grant_type",
                "client_credentials",
                "client_id",
                squidex.clientId(),
                "client_secret",
                squidex.clientSecret(),
                "scope",
                "squidex-api");

        String body = form.entrySet().stream()
                .map(x -> x.getKey() + "=" + URLEncoder.encode(x.getValue(), StandardCharsets.UTF_8))
                .collect(Collectors.joining("&"));

        HttpRequest request = HttpRequest.newBuilder(URI.create(squidex.url() + "/identity-server/connect/token"))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

        return http.sendAsync(request, BodyHandlers.ofString()).thenApply(response -> {
            if (response.statusCode() != 200) {
                throw new IllegalStateException("Cannot get token, status " + response.statusCode());
            }

            return JsonParser.parseString(response.body())
                    .getAsJsonObject()
                    .get("access_token")
                    .getAsString();
        });
    }

    private static class Listener implements WebSocket.Listener {
        private static final String SUBSCRIPTION = """
                {"id":"1","type":"subscribe","payload":{"query":"subscription { contentChanges { id } }"}}""";

        private final SseEmitter emitter;
        private final StringBuilder message = new StringBuilder();

        Listener(SseEmitter emitter) {
            this.emitter = emitter;
        }

        @Override
        public void onOpen(WebSocket socket) {
            socket.sendText("{\"type\":\"connection_init\"}", true);
            socket.request(1);
        }

        @Override
        public CompletionStage<?> onText(WebSocket socket, CharSequence data, boolean last) {
            message.append(data);

            if (last) {
                handle(
                        socket,
                        JsonParser.parseString(message.toString())
                                .getAsJsonObject()
                                .get("type")
                                .getAsString());
                message.setLength(0);
            }

            socket.request(1);
            return null;
        }

        @Override
        public CompletionStage<?> onClose(WebSocket socket, int statusCode, String reason) {
            emitter.complete();
            return null;
        }

        @Override
        public void onError(WebSocket socket, Throwable error) {
            LOGGER.warn("The connection for the live preview has been closed.", error);
            emitter.complete();
        }

        private void handle(WebSocket socket, String type) {
            switch (type) {
                case "connection_ack" -> socket.sendText(SUBSCRIPTION, true);
                case "ping" -> socket.sendText("{\"type\":\"pong\"}", true);
                case "next" -> send(emitter, "message", "changed");
                case "complete", "error" -> emitter.complete();
                default -> {}
            }
        }
    }
}
