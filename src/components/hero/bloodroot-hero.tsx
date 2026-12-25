import { ArrowDown, ExternalLink, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

import { BloodrootWordmark } from "@/components/logo/bloodroot-wordmark";
import { Button } from "@/components/ui/button";
import { useStudioProfile } from "@/context/studio-profile";

export const BloodrootHero = () => {
  const studio = useStudioProfile();

  return (
    <section
      aria-labelledby="studio-heading"
      className="hero-glow flex flex-col items-center gap-7 px-4 pt-24 pb-12 text-center sm:gap-9 sm:pt-32 sm:pb-16 lg:pb-20"
    >
      <a
        className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/70 px-3.5 py-1.5 text-xs font-medium tracking-widest text-muted-foreground uppercase transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4"
        href={studio.googleMapsUrl}
        rel="noopener noreferrer"
        target="_blank"
      >
        <MapPin aria-hidden="true" className="size-3.5 text-primary" />
        <span>{studio.cityState}</span>
        <span className="sr-only"> in Google Maps</span>
      </a>

      <h1 className="w-full max-w-2xl" id="studio-heading">
        <span className="sr-only">{studio.name}</span>
        <BloodrootWordmark
          aria-hidden="true"
          className="h-auto w-full text-foreground"
        />
      </h1>

      <div className="flex flex-col items-center gap-5">
        <p className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
          Custom tattoos by appointment
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            nativeButton={false}
            radius="pill"
            render={<Link to="/#artists-section" />}
            size="lg"
          >
            <span>Meet the Artists</span>
            <ArrowDown data-icon="inline-end" />
          </Button>
          <Button
            nativeButton={false}
            radius="pill"
            render={
              <a
                aria-label="Consent Form"
                href={studio.consentFormUrl}
                rel="noopener noreferrer"
                target="_blank"
              />
            }
            size="lg"
            variant="outline"
          >
            <span>Consent Form</span>
            <ExternalLink data-icon="inline-end" />
          </Button>
        </div>
      </div>
    </section>
  );
};
