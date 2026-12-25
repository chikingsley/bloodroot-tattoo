import { z } from "zod";

import type { StudioInfo } from "@/data/studio";

export interface LiveStudioInfo extends StudioInfo {
  readonly phone?: string;
  readonly phoneHref?: string;
}

const syncedStudioProfileSchema = z.object({
  googleMapsUrl: z.url().nullable().optional(),
  phone: z.string().min(1).nullable().optional(),
  phoneHref: z.string().startsWith("tel:").nullable().optional(),
  updatedAt: z.string().nullable().optional(),
});

export type SyncedStudioProfile = z.infer<typeof syncedStudioProfileSchema>;

const isGoogleMapsUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);

    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "www.google.com" ||
        parsed.hostname === "maps.google.com")
    );
  } catch {
    return false;
  }
};

export const mergeStudioProfile = (
  base: StudioInfo,
  synced: SyncedStudioProfile | null
): LiveStudioInfo => {
  if (!synced) {
    return base;
  }

  const syncedMapsUrl = synced.googleMapsUrl;

  const googleMapsUrl =
    syncedMapsUrl !== null &&
    syncedMapsUrl !== undefined &&
    isGoogleMapsUrl(syncedMapsUrl)
      ? syncedMapsUrl
      : base.googleMapsUrl;

  const { phone, phoneHref } = synced;

  if (
    phone !== null &&
    phone !== undefined &&
    phone.length > 0 &&
    phoneHref !== null &&
    phoneHref !== undefined &&
    phoneHref.startsWith("tel:")
  ) {
    return {
      ...base,
      googleMapsUrl,
      phone,
      phoneHref,
    };
  }

  return {
    ...base,
    googleMapsUrl,
  };
};

export const fetchSyncedStudioProfile = async (
  signal: AbortSignal
): Promise<SyncedStudioProfile | null> => {
  const response = await fetch("/api/studio", { signal });

  if (!response.ok) {
    return null;
  }

  const parsed = syncedStudioProfileSchema.safeParse(await response.json());

  if (!parsed.success) {
    return null;
  }

  return parsed.data;
};
