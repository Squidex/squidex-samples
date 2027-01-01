import { SquidexClient } from "../src";

describe("Signals", () => {
    it("should cancel request with signal of caller when timeout is configured", async () => {
        const client = createClient(60_000);
        const controller = new AbortController();

        const request = client.languages.getLanguages({ signal: controller.signal });

        controller.abort();

        await expect(request).rejects.toThrow();
    });

    it("should cancel request after timeout when signal of caller is provided", async () => {
        const client = createClient(50);
        const controller = new AbortController();

        await expect(client.languages.getLanguages({ signal: controller.signal })).rejects.toThrow();
        expect(controller.signal.aborted).toBe(false);
    });

    it("should cancel request after timeout without signal of caller", async () => {
        const client = createClient(50);

        await expect(client.languages.getLanguages()).rejects.toThrow();
    });
});

function createClient(timeout: number) {
    return new SquidexClient({
        appName: "my-app",
        clientId: "client-id",
        clientSecret: "client-secret",
        url: "https://squidex.example",
        timeout,
        fetcher: async (input, init) => {
            if (input.toString().endsWith("/identity-server/connect/token")) {
                return new Response(JSON.stringify({ access_token: "token", expires_in: 3600 }));
            }

            // Never answer, so that only the signal can end the request.
            return new Promise<Response>((_, reject) => {
                const signal = init?.signal;

                if (signal?.aborted) {
                    reject(signal.reason);
                    return;
                }

                signal?.addEventListener("abort", () => reject(signal.reason), { once: true });
            });
        },
    });
}
