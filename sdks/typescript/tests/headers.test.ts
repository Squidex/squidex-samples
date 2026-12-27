import { addHeader } from "../src/wrapper/headers";

describe("Headers", () => {
    it.each([
        ["object", { Authorization: "old" }],
        ["array", [["Authorization", "old"]] as [string, string][]],
        ["headers", new Headers({ Authorization: "old" })],
    ])("should replace existing value when headers are an %s", (_, headers) => {
        const init: RequestInit = { headers };

        addHeader(init, "Authorization", "new");

        expect(new Headers(init.headers).get("Authorization")).toBe("new");
    });
});
