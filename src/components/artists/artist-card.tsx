import { ArrowRight, Globe, Mail } from "lucide-react";
import { Link } from "react-router-dom";

import { NewClientForm } from "@/components/artists/new-client-form";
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
  <Card className="group h-full" variant="framed">
    <Link
      aria-label={`View ${artist.name}'s profile`}
      className="relative block aspect-square w-full overflow-hidden bg-muted"
      to={`/artist/${artist.slug}`}
    >
      <img
        alt={`Portrait of tattoo artist ${artist.name}`}
        className="artist-card-media size-full object-cover object-[50%_25%]"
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

        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-2 text-xs text-muted-foreground">
          <a
            className="inline-flex w-fit items-center gap-1.5 text-foreground/90 transition-colors hover:text-primary"
            href={artist.instagramUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            <InstagramIcon className="size-3.5 shrink-0 text-primary" />
            <span>{artist.instagramHandle}</span>
          </a>
          {artist.website === undefined ? null : (
            <a
              className="inline-flex items-center gap-1.5 text-foreground/90 transition-colors hover:text-primary"
              href={`https://${artist.website}/`}
              rel="noopener noreferrer"
              target="_blank"
            >
              <Globe className="size-3.5 shrink-0 text-primary" />
              <span>{artist.website}</span>
            </a>
          )}
          <a
            className="inline-flex w-full items-center gap-1.5 text-foreground/90 transition-colors hover:text-primary"
            href={`mailto:${artist.email}`}
          >
            <Mail className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">{artist.email}</span>
          </a>
        </div>
        <NewClientForm artist={artist} compact />
      </div>
    </CardContent>

    <CardFooter>
      <Button
        className="w-full"
        nativeButton={false}
        render={
          <Link
            aria-label={`View ${artist.name}'s portfolio`}
            to={`/artist/${artist.slug}`}
          />
        }
        size="lg"
        variant="default"
      >
        <span>View Portfolio</span>
        <ArrowRight data-icon="inline-end" />
      </Button>
    </CardFooter>
  </Card>
);
