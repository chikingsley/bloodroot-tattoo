import { ArtistCard } from "@/components/artists/artist-card";
import { ARTISTS } from "@/data/artists";

export const ArtistGrid = () => (
  <section
    aria-labelledby="artists-heading"
    className="relative scroll-mt-20 pt-4 pb-20 sm:pt-6 sm:pb-28"
    id="artists-section"
  >
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:gap-12 sm:px-6 lg:px-8">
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 xl:gap-6">
        {ARTISTS.map((artist) => (
          <ArtistCard artist={artist} key={artist.slug} />
        ))}
      </div>
    </div>
  </section>
);
