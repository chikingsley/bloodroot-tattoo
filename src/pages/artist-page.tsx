import { ArrowLeft, FileCheck2, Globe, Mail } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { ArtistGallery } from "@/components/artists/artist-gallery";
import { NewClientForm } from "@/components/artists/new-client-form";
import { InstagramIcon } from "@/components/icons/instagram-icon";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getArtistBySlug } from "@/data/artists";
import type { PortfolioItem } from "@/data/artists";
import { STUDIO } from "@/data/studio";
import {
  fetchSyncedPortfolio,
  mergePortfolioItems,
} from "@/lib/portfolio-feed";
import { NotFoundPage } from "@/pages/not-found-page";

export const ArtistPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const artist = getArtistBySlug(slug);

  const [syncedFeed, setSyncedFeed] = useState<{
    readonly items: readonly PortfolioItem[];
    readonly slug: string;
  }>({ items: [], slug: "" });

  useEffect(() => {
    const controller = new AbortController();

    if (artist) {
      const artistSlug = artist.slug;

      const load = async (): Promise<void> => {
        try {
          const items = await fetchSyncedPortfolio(
            artistSlug,
            controller.signal
          );

          if (!controller.signal.aborted && items.length > 0) {
            setSyncedFeed({ items, slug: artistSlug });
          }
        } catch {
          // Keep bundled portfolio intact if the live feed request fails or aborts.
        }
      };

      void load();
    }

    return () => {
      controller.abort();
    };
  }, [artist]);

  const portfolioItems = useMemo(() => {
    if (!artist) {
      return [];
    }

    const syncedItems = syncedFeed.slug === artist.slug ? syncedFeed.items : [];

    return mergePortfolioItems(syncedItems, artist.portfolio);
  }, [artist, syncedFeed]);

  if (!artist) {
    return <NotFoundPage />;
  }

  const emailPrimary = artist.emailBooking !== undefined;

  return (
    <div className="pt-20">
      <section className="relative overflow-hidden border-b border-border/60 bg-card/40 py-12 sm:py-16">
        <div
          aria-hidden="true"
          className="artist-glow pointer-events-none absolute inset-0 -z-10"
        />

        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 sm:px-6 lg:px-8">
          <div>
            <Button
              nativeButton={false}
              render={
                <Link aria-label="Back to Artists" to="/#artists-section" />
              }
              size="sm"
              variant="outline"
            >
              <ArrowLeft data-icon="inline-start" />
              <span>Back to Artists</span>
            </Button>
          </div>

          <div className="flex flex-col items-center gap-8 text-center md:flex-row md:items-start md:text-left">
            <div className="size-40 shrink-0 overflow-hidden rounded-full border-2 border-primary/75 bg-muted shadow-lg ring-4 ring-primary/15 sm:size-52">
              <img
                alt={`Portrait of tattoo artist ${artist.name}`}
                className="size-full object-cover object-[50%_25%]"
                src={artist.profileImage}
              />
            </div>

            <div className="flex flex-1 flex-col items-center gap-4 md:items-start">
              <p className="text-xs font-medium tracking-widest text-primary uppercase">
                Resident Artist &bull; {STUDIO.cityState}
                {artist.pronouns === undefined ? null : (
                  <span> &bull; {artist.pronouns}</span>
                )}
              </p>
              <h1 className="font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
                {artist.name}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
                {artist.bio}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 md:justify-start">
                {emailPrimary ? (
                  <Button
                    nativeButton={false}
                    render={
                      <a
                        aria-label={`Email ${artist.name}`}
                        href={`mailto:${artist.email}`}
                      />
                    }
                    radius="pill"
                    size="lg"
                  >
                    <Mail data-icon="inline-start" />
                    <span>{artist.email}</span>
                  </Button>
                ) : null}

                <Button
                  nativeButton={false}
                  render={
                    <a
                      aria-label={
                        emailPrimary
                          ? `${artist.name} on Instagram`
                          : `Book with ${artist.name} on Instagram`
                      }
                      href={artist.instagramUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  }
                  radius="pill"
                  size="lg"
                  variant={emailPrimary ? "outline" : "default"}
                >
                  <InstagramIcon data-icon="inline-start" />
                  <span>
                    {emailPrimary
                      ? artist.instagramHandle
                      : "Book on Instagram"}
                  </span>
                </Button>

                {artist.website === undefined ? null : (
                  <Button
                    nativeButton={false}
                    render={
                      <a
                        aria-label={`${artist.name}'s website`}
                        href={`https://${artist.website}/`}
                        rel="noopener noreferrer"
                        target="_blank"
                      />
                    }
                    radius="pill"
                    size="lg"
                    variant="outline"
                  >
                    <Globe data-icon="inline-start" />
                    <span>{artist.website}</span>
                  </Button>
                )}

                <NewClientForm artist={artist} />

                {emailPrimary ? null : (
                  <Button
                    nativeButton={false}
                    render={
                      <a
                        aria-label={`Email ${artist.name}`}
                        href={`mailto:${artist.email}`}
                      />
                    }
                    radius="pill"
                    size="lg"
                    variant="outline"
                  >
                    <Mail data-icon="inline-start" />
                    <span>{artist.email}</span>
                  </Button>
                )}
              </div>

              {artist.emailBooking === undefined ? null : (
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {artist.emailBooking.instructions}{" "}
                  <a
                    className="text-primary underline underline-offset-4 transition-colors hover:text-foreground"
                    href={artist.emailBooking.detailsUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Booking details
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <ArtistGallery
        artistName={artist.name}
        items={portfolioItems}
        key={artist.slug}
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <Separator className="mb-8" />
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-card/70 p-6 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <h2 className="font-heading text-lg font-medium text-foreground">
              Already booked with {artist.name}?
            </h2>
            <p className="text-sm text-muted-foreground">
              Complete the Bloodroot Tattoo Collective digital consent form
              before your session.
            </p>
          </div>
          <Button
            className="shrink-0"
            nativeButton={false}
            render={
              <a
                aria-label="Open Studio Consent Form"
                href={STUDIO.consentFormUrl}
                rel="noopener noreferrer"
                target="_blank"
              />
            }
            size="default"
            variant="outline"
          >
            <FileCheck2 data-icon="inline-start" />
            <span>Studio Consent Form</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
