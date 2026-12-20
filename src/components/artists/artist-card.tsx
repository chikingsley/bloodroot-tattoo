import { ArrowRight, ExternalLink, Mail } from "lucide-react";
import { Link } from "react-router-dom";

import { InstagramIcon } from "@/components/icons/instagram-icon";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Artist } from "@/data/artists";

interface ArtistCardProps {
  readonly artist: Artist;
}

export const ArtistCard = ({ artist }: ArtistCardProps) => (
  <Card className="group h-full" data-artist-card="true" variant="framed">
    <Link
      aria-label={`View ${artist.name}'s tattoo portfolio`}
      className="relative block aspect-square w-full overflow-hidden bg-muted"
      to={`/artist/${artist.slug}`}
    >
      <img
        alt={`Portrait of tattoo artist ${artist.name}`}
        className="artist-card-media size-full object-cover"
        decoding="async"
        loading="lazy"
        src={artist.profileImage}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-background/70 via-transparent to-transparent opacity-60 transition-opacity duration-200 group-hover:opacity-35"
      />
    </Link>

    <CardHeader>
      <CardTitle size="lg">
        <Link
          className="transition-colors hover:text-primary"
          to={`/artist/${artist.slug}`}
        >
          {artist.name}
        </Link>
      </CardTitle>
    </CardHeader>

    <CardContent className="flex-1">
      <div className="flex h-full flex-col gap-4">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {artist.bio}
        </p>

        <div className="mt-auto flex flex-col gap-1.5 pt-2 text-xs text-muted-foreground">
          <a
            className="inline-flex w-fit items-center gap-1.5 text-foreground/90 transition-colors hover:text-primary"
            href={artist.instagramUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            <InstagramIcon className="size-3.5 shrink-0 text-primary" />
            <span>{artist.instagramHandle}</span>
          </a>
          <a
            className="inline-flex min-w-0 items-center gap-1.5 truncate text-foreground/90 transition-colors hover:text-primary"
            href={`mailto:${artist.email}`}
          >
            <Mail className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">{artist.email}</span>
          </a>
        </div>
      </div>
    </CardContent>

    <CardFooter>
      <div className="flex w-full flex-col gap-2.5">
        <Button
          className="w-full"
          nativeButton={false}
          render={
            <Link
              aria-label={`View ${artist.name}'s Portfolio`}
              to={`/artist/${artist.slug}`}
            />
          }
          size="lg"
          variant="default"
        >
          <span>View Portfolio</span>
          <ArrowRight data-icon="inline-end" />
        </Button>

        {artist.bookingFormUrl === undefined ? null : (
          <Button
            className="w-full"
            nativeButton={false}
            render={
              <a
                aria-label={`${artist.name}'s ${artist.bookingFormLabel ?? "New Client Form"}`}
                href={artist.bookingFormUrl}
                rel="noopener noreferrer"
                target="_blank"
              />
            }
            size="default"
            variant="outline"
          >
            <span>{artist.bookingFormLabel ?? "New Client Form"}</span>
            <ExternalLink data-icon="inline-end" />
          </Button>
        )}
      </div>
    </CardFooter>
  </Card>
);
