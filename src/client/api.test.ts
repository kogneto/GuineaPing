import { afterEach, describe, expect, it, vi } from "vitest";
import { api, ApiError } from "./api";

function reply(status: number, body: string) {
  vi.stubGlobal("fetch", async () => new Response(body, { status }));
}

afterEach(() => vi.unstubAllGlobals());

describe("api", () => {
  it("reports a failing reply that is not JSON as a failed request", async () => {
    reply(502, "<html>Bad gateway</html>");
    const e = (await api("/x").catch((err) => err)) as ApiError;
    expect(e).toBeInstanceOf(ApiError);
    expect(e.status).toBe(502);
    expect(e.message).toBe("Request failed (502)");
  });
  it("keeps the error of a JSON reply", async () => {
    reply(404, JSON.stringify({ error: "No such thing" }));
    const e = (await api("/x").catch((err) => err)) as ApiError;
    expect(e.message).toBe("No such thing");
    expect(e.status).toBe(404);
  });
  it("still throws a SyntaxError for a 2xx reply that is not JSON", async () => {
    reply(200, "<html>sign in</html>");
    await expect(api("/x")).rejects.toBeInstanceOf(SyntaxError);
  });
  it("returns JSON data", async () => {
    reply(200, '{"a":1}');
    await expect(api("/x")).resolves.toEqual({ a: 1 });
  });
});
