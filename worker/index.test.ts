import { env, exports } from "cloudflare:workers";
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

  it("returns an empty manifest when an artist has no synced R2 items yet", async () => {
    const response = await exports.default.fetch(
      "https://example.test/api/portfolio/alex"
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toStrictEqual({
      items: [],
      slug: "alex",
      updatedAt: null,
    });
  });

  it("serves synced portfolio manifests from R2", async () => {
    const payload = {
      items: [
        {
          alt: "Recent black and grey tattoo by Kelechi",
          id: "ig-DhUFYn7nigY",
          permalink: "https://www.instagram.com/p/DhUFYn7nigY/",
          source: "instagram",
          src: "/media/artists/kelechi/DhUFYn7nigY-12345678.webp",
          type: "image",
        },
      ],
      slug: "kelechi",
      updatedAt: "2026-12-25T02:00:00Z",
    };

    await env.MEDIA.put(
      "artists/kelechi/manifest.json",
      JSON.stringify(payload),
      { httpMetadata: { contentType: "application/json" } }
    );

    const response = await exports.default.fetch(
      "https://example.test/api/portfolio/kelechi"
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("application/json");
    await expect(response.json()).resolves.toStrictEqual(payload);
  });

  it("serves R2 media objects with immutable cache headers and byte ranges", async () => {
    await env.MEDIA.put("artists/kelechi/sample-aabbccdd.webp", "0123456789", {
      httpMetadata: { contentType: "image/webp" },
    });

    const full = await exports.default.fetch(
      "https://example.test/media/artists/kelechi/sample-aabbccdd.webp"
    );

    expect(full.status).toBe(200);
    expect(full.headers.get("Cache-Control")).toContain("immutable");
    await expect(full.text()).resolves.toBe("0123456789");

    const partial = await exports.default.fetch(
      "https://example.test/media/artists/kelechi/sample-aabbccdd.webp",
      { headers: { Range: "bytes=2-5" } }
    );

    expect(partial.status).toBe(206);
    await expect(partial.text()).resolves.toBe("2345");
  });

  it("returns an unsynced fallback when studio profile is absent in R2", async () => {
    const response = await exports.default.fetch(
      "https://example.test/api/studio"
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toStrictEqual({
      synced: false,
      updatedAt: null,
    });
  });

  it("serves synced Google Places studio profile from R2", async () => {
    const payload = {
      googleMapsUrl: "https://www.google.com/maps?cid=2353006030271681097",
      latitude: 39.6508887,
      longitude: -79.9249438,
      name: "Bloodroot Tattoo Collective",
      phone: "(304) 241-1234",
      phoneHref: "tel:+13042411234",
      placeId: "ChIJ9WUIjdF7NYgRSRKyjISOpyA",
      updatedAt: "2026-12-25T04:40:00Z",
    };

    await env.MEDIA.put("studio/profile.json", JSON.stringify(payload), {
      httpMetadata: { contentType: "application/json" },
    });

    const response = await exports.default.fetch(
      "https://example.test/api/studio"
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("application/json");
    await expect(response.json()).resolves.toStrictEqual(payload);
  });

  it("rejects traversal and missing R2 media keys with 404", async () => {
    const invalid = await exports.default.fetch(
      "https://example.test/media/not-artists/secret.txt"
    );

    const missing = await exports.default.fetch(
      "https://example.test/media/artists/kelechi/missing.webp"
    );

    expect(invalid.status).toBe(404);
    expect(missing.status).toBe(404);
  });
});
