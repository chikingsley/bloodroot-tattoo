import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

import { ArtistCard } from "@/components/artists/artist-card";
import { RootBridge } from "@/components/home/root-bridge";
import { ARTISTS } from "@/data/artists";

gsap.registerPlugin(ScrollTrigger);

export const ArtistGrid = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const mm = gsap.matchMedia();

    if (section) {
      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          const cards = gsap.utils.toArray<HTMLElement>(
            "[data-artist-card='true']",
            section
          );

          if (cards.length === 0) {
            return;
          }

          gsap.from(cards, {
            duration: 0.6,
            ease: "power3.out",
            opacity: 0,
            scrollTrigger: {
              once: true,
              start: "top 82%",
              trigger: section,
            },
            stagger: { amount: 0.16, ease: "power2.out" },
            y: 18,
          });
        },
        section
      );
    }

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      aria-labelledby="artists-heading"
      className="relative scroll-mt-20 pt-6 pb-20 sm:pt-10 sm:pb-28"
      id="artists-section"
      ref={sectionRef}
    >
      <div className="mx-auto flex max-w-6xl flex-col px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-xs font-medium tracking-widest text-primary uppercase">
            The Collective
          </p>
          <h2
            className="font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl md:text-5xl"
            id="artists-heading"
          >
            Meet Our Artists
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Explore portfolios and reach out directly to your artist to start a
            custom piece.
          </p>
        </div>

        <div className="mt-4 mb-2 sm:mt-6 sm:mb-3">
          <RootBridge />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {ARTISTS.map((artist) => (
            <ArtistCard artist={artist} key={artist.slug} />
          ))}
        </div>
      </div>
    </section>
  );
};
