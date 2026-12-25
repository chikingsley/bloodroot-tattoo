import { Compass, ExternalLink, MapPin, Phone } from "lucide-react";

import { InstagramIcon } from "@/components/icons/instagram-icon";
import { StudioAddress } from "@/components/layout/studio-address";
import { BloodrootWordmark } from "@/components/logo/bloodroot-wordmark";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useStudioProfile } from "@/context/studio-profile";

const COPYRIGHT_YEAR = new Date().getFullYear();

export const Footer = () => {
  const studio = useStudioProfile();

  return (
    <footer className="safe-bottom border-t border-border bg-card/60 py-12 sm:py-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div className="flex flex-col gap-4">
            <BloodrootWordmark className="h-9 w-auto self-start text-foreground" />
            <StudioAddress />
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                nativeButton={false}
                render={
                  <a
                    aria-label="Google Maps directions to Bloodroot Tattoo Collective"
                    href={studio.googleMapsUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  />
                }
                size="sm"
                variant="outline"
              >
                <MapPin data-icon="inline-start" />
                <span>Google Maps</span>
              </Button>
              <Button
                nativeButton={false}
                render={
                  <a
                    aria-label="Apple Maps directions to Bloodroot Tattoo Collective"
                    href={studio.appleMapsUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  />
                }
                size="sm"
                variant="outline"
              >
                <Compass data-icon="inline-start" />
                <span>Apple Maps</span>
              </Button>
              {studio.phone !== undefined && studio.phoneHref !== undefined ? (
                <Button
                  nativeButton={false}
                  render={
                    <a
                      aria-label={`Call ${studio.name} at ${studio.phone}`}
                      href={studio.phoneHref}
                    />
                  }
                  size="sm"
                  variant="outline"
                >
                  <Phone data-icon="inline-start" />
                  <span>{studio.phone}</span>
                </Button>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-heading text-lg font-medium text-foreground">
              Hours &amp; Appointments
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {studio.hoursPolicy}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {studio.bookingNote}
            </p>
            <div className="pt-1">
              <Button
                nativeButton={false}
                render={
                  <a
                    aria-label="Open Bloodroot Tattoo Collective Client Consent Form"
                    href={studio.consentFormUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  />
                }
                size="sm"
                variant="secondary"
              >
                <span>Client Consent Form</span>
                <ExternalLink data-icon="inline-end" />
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-heading text-lg font-medium text-foreground">
              Follow Us
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Flash announcements, guest spots, and recent work from the
              collective.
            </p>
            <div>
              <Button
                nativeButton={false}
                render={
                  <a
                    aria-label="Bloodroot Tattoo Collective on Instagram"
                    href={studio.instagramUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  />
                }
                size="sm"
                variant="outline"
              >
                <InstagramIcon data-icon="inline-start" />
                <span>{studio.instagramHandle}</span>
              </Button>
            </div>
          </div>
        </div>

        <Separator />

        <div className="flex flex-col items-center justify-between gap-2 text-xs text-muted-foreground sm:flex-row">
          <p>
            &copy; {COPYRIGHT_YEAR} {studio.name}. All rights reserved.
          </p>
          <p>{studio.cityState}</p>
        </div>
      </div>
    </footer>
  );
};
