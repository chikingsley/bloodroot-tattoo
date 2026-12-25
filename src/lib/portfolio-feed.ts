import { z } from "zod";

import type { PortfolioItem } from "@/data/artists";

const syncedPortfolioItemSchema = z.object({
  alt: z.string().min(1),
  id: z.string().min(1),
  permalink: z.url().optional(),
  poster: z.string().startsWith("/media/").optional(),
  source: z.enum(["curated", "instagram"]).optional(),
  src: z.string().startsWith("/media/"),
  type: z.enum(["image", "video"]),
});

const syncedManifestSchema = z.object({
  items: z.array(syncedPortfolioItemSchema),
  slug: z.string(),
  updatedAt: z.string().nullable(),
});

interface MutablePortfolioItem {
  alt: string;
  id: string;
  permalink?: string;
  poster?: string;
  source?: "curated" | "instagram";
  src: string;
  type: "image" | "video";
}

export const mergePortfolioItems = (
  synced: readonly PortfolioItem[],
  curated: readonly PortfolioItem[]
): readonly PortfolioItem[] => {
  if (synced.length === 0) {
    return curated;
  }

  const seenIds = new Set<string>();
  const seenSrcs = new Set<string>();
  const merged: PortfolioItem[] = [];

  for (const item of [...synced, ...curated]) {
    if (seenIds.has(item.id) || seenSrcs.has(item.src)) {
      continue;
    }

    seenIds.add(item.id);
    seenSrcs.add(item.src);
    merged.push(item);
  }

  return merged;
};

export const fetchSyncedPortfolio = async (
  slug: string,
  signal: AbortSignal
): Promise<readonly PortfolioItem[]> => {
  const response = await fetch(`/api/portfolio/${encodeURIComponent(slug)}`, {
    signal,
  });

  if (!response.ok) {
    return [];
  }

  const parsed = syncedManifestSchema.safeParse(await response.json());

  if (!parsed.success) {
    return [];
  }

  return parsed.data.items.map((item) => {
    const normalized: MutablePortfolioItem = {
      alt: item.alt,
      id: item.id,
      src: item.src,
      type: item.type,
    };

    if (item.permalink !== undefined) {
      normalized.permalink = item.permalink;
    }

    if (item.poster !== undefined) {
      normalized.poster = item.poster;
    }

    if (item.source !== undefined) {
      normalized.source = item.source;
    }

    return normalized;
  });
};
