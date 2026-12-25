import { describe, expect, it } from "vitest";

import type { PortfolioItem } from "@/data/artists";
import { mergePortfolioItems } from "@/lib/portfolio-feed";

const curated: readonly PortfolioItem[] = [
  {
    alt: "Curated piece 1",
    id: "kelechi-tattoo-001",
    src: "/artists/kelechi/portfolio/tattoo-001.jpg",
    type: "image",
  },
  {
    alt: "Curated piece 2",
    id: "kelechi-tattoo-002",
    src: "/artists/kelechi/portfolio/tattoo-002.jpg",
    type: "image",
  },
];

describe(mergePortfolioItems, () => {
  it("returns curated items unchanged when no synced items exist", () => {
    expect(mergePortfolioItems([], curated)).toBe(curated);
  });

  it("prepends synced Instagram items ahead of curated work without duplicates", () => {
    const synced: readonly PortfolioItem[] = [
      {
        alt: "New IG tattoo",
        id: "ig-DhUFYn7nigY",
        permalink: "https://www.instagram.com/p/DhUFYn7nigY/",
        source: "instagram",
        src: "/media/artists/kelechi/DhUFYn7nigY-a1b2c3d4.webp",
        type: "image",
      },
      {
        alt: "Duplicate by src",
        id: "ig-duplicate",
        src: "/artists/kelechi/portfolio/tattoo-001.jpg",
        type: "image",
      },
    ];

    const merged = mergePortfolioItems(synced, curated);

    expect(merged.map((item) => item.id)).toStrictEqual([
      "ig-DhUFYn7nigY",
      "ig-duplicate",
      "kelechi-tattoo-002",
    ]);
  });
});
