import { cn } from "cn";
import { MapPin } from "lucide-react";

import { STUDIO } from "@/data/studio";

export const StudioAddress = ({
  className,
}: {
  readonly className?: string;
}) => (
  <a
    className="group inline-flex w-fit items-start gap-2 rounded-sm text-sm focus-visible:outline-2 focus-visible:outline-offset-4"
    href={STUDIO.googleMapsUrl}
    rel="noopener noreferrer"
    target="_blank"
  >
    <MapPin
      aria-hidden="true"
      className="mt-0.5 size-5 shrink-0 text-primary"
    />
    <span className="flex flex-col gap-1">
      <span
        className={cn(
          "font-medium text-foreground decoration-primary underline-offset-4 group-hover:underline",
          className
        )}
      >
        {STUDIO.addressLine1}
      </span>
      <span className="text-muted-foreground">{STUDIO.addressLine2}</span>
      <span className="sr-only">Open in Google Maps</span>
    </span>
  </a>
);
