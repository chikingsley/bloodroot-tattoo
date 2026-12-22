import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

describe("Worker API", () => {
  it("serves health from the Workers runtime", async () => {
    const response = await exports.default.fetch(
      "https://example.test/api/health"
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toStrictEqual({
      environment: "test",
      status: "ok",
    });
  });

  it.each(["/api", "/api/", "/api/unknown"])(
    "returns a JSON 404 for %s",
    async (path) => {
      const response = await exports.default.fetch(
        `https://example.test${path}`
      );

      expect(response.status).toBe(404);
      expect(response.headers.get("Content-Type")).toContain(
        "application/json"
      );
      await expect(response.json()).resolves.toStrictEqual({
        error: "Unknown API route",
      });
    }
  );
});
