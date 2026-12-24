import { ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Artist } from "@/data/artists";

interface NewClientFormProps {
  readonly artist: Artist;
  readonly compact?: boolean;
}

export const NewClientForm = ({
  artist,
  compact = false,
}: NewClientFormProps) =>
  artist.bookingFormUrl === undefined ? null : (
    <Button
      className={compact ? "w-full" : undefined}
      nativeButton={false}
      radius={compact ? "default" : "pill"}
      render={
        <a
          aria-label={`New client form for ${artist.name}`}
          href={artist.bookingFormUrl}
          rel="noopener noreferrer"
          target="_blank"
        />
      }
      size={compact ? "default" : "lg"}
      variant={compact ? "outline" : "secondary"}
    >
      <span>{artist.bookingFormLabel ?? "New client form"}</span>
      <ExternalLink data-icon="inline-end" />
    </Button>
  );
