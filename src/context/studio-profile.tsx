import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useState } from "react";

import { STUDIO } from "@/data/studio";
import type { LiveStudioInfo } from "@/lib/studio-profile";
import {
  fetchSyncedStudioProfile,
  mergeStudioProfile,
} from "@/lib/studio-profile";

const StudioProfileContext = createContext<LiveStudioInfo>(STUDIO);

export const StudioProfileProvider = ({
  children,
  initialProfile,
}: {
  readonly children: ReactNode;
  readonly initialProfile?: LiveStudioInfo;
}) => {
  const [profile, setProfile] = useState<LiveStudioInfo>(
    initialProfile ?? STUDIO
  );

  useEffect(() => {
    const controller = new AbortController();

    if (initialProfile === undefined) {
      const load = async () => {
        try {
          const synced = await fetchSyncedStudioProfile(controller.signal);

          if (!synced || controller.signal.aborted) {
            return;
          }

          const merged = mergeStudioProfile(STUDIO, synced);
          setProfile((current) =>
            current.googleMapsUrl === merged.googleMapsUrl &&
            current.phone === merged.phone &&
            current.phoneHref === merged.phoneHref
              ? current
              : merged
          );
        } catch {
          // Keep static STUDIO defaults on offline or aborted requests.
        }
      };

      void load();
    }

    return () => {
      controller.abort();
    };
  }, [initialProfile]);

  return (
    <StudioProfileContext value={profile}>{children}</StudioProfileContext>
  );
};

export const useStudioProfile = (): LiveStudioInfo =>
  useContext(StudioProfileContext);
