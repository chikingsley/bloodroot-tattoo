import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

describe("Worker API", () => {
  it("serves health from the Workers runtime", async () => {
    const response = await exports.default.fetch(
      "https://example.test/api/health"
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toStrictEqual({
      environment: "production",
      status: "ok",
    });
  });
});
