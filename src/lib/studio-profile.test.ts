import { describe, expect, it } from "vitest";

import { STUDIO } from "@/data/studio";
import { mergeStudioProfile } from "@/lib/studio-profile";

describe(mergeStudioProfile, () => {
  it("keeps static studio defaults when synced data has no phone", () => {
    const merged = mergeStudioProfile(STUDIO, {
      googleMapsUrl: "https://www.google.com/maps?cid=2353006030271681097",
      phone: null,
      phoneHref: null,
      updatedAt: "2026-12-25T04:40:00Z",
    });

    expect(merged.googleMapsUrl).toBe(
      "https://www.google.com/maps?cid=2353006030271681097"
    );
    expect(merged.phone).toBeUndefined();
    expect(merged.phoneHref).toBeUndefined();
  });

  it("merges a live phone number and ignores untrusted map URLs", () => {
    const merged = mergeStudioProfile(STUDIO, {
      googleMapsUrl: "https://evil.example/maps",
      phone: "(304) 241-1234",
      phoneHref: "tel:+13042411234",
      updatedAt: "2026-12-25T04:40:00Z",
    });

    expect(merged.googleMapsUrl).toBe(STUDIO.googleMapsUrl);
    expect(merged.phone).toBe("(304) 241-1234");
    expect(merged.phoneHref).toBe("tel:+13042411234");
  });
});
