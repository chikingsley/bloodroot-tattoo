import { cn } from "cn";
import { ChevronLeft, ChevronRight, ExternalLink, Play } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { InstagramIcon } from "@/components/icons/instagram-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PortfolioItem } from "@/data/artists";

interface ArtistGalleryProps {
  readonly artistName: string;
  readonly items: readonly PortfolioItem[];
}

type FilterTab = "all" | "image" | "video";

const INITIAL_VISIBLE = 12;

interface GalleryTileProps {
  readonly item: PortfolioItem;
  readonly onSelect: () => void;
}

const GalleryTile = ({ item, onSelect }: GalleryTileProps) => {
  const [loaded, setLoaded] = useState(false);
  const previewSrc = item.type === "video" ? (item.poster ?? "") : item.src;

  return (
    <button
      aria-label={`Open ${item.alt}`}
      className="group press-feedback relative aspect-square w-full cursor-pointer overflow-hidden rounded-xl border border-border bg-card text-left focus-visible:ring-3 focus-visible:ring-ring"
      onClick={onSelect}
      type="button"
    >
      {loaded ? null : <Skeleton className="absolute inset-0 size-full" />}

      {item.type === "video" ? (
        <div className="relative flex size-full items-center justify-center bg-background">
          {previewSrc === "" ? null : (
            <img
              alt={item.alt}
              className={cn(
                "artist-card-media size-full object-cover transition-opacity duration-200",
                loaded ? "opacity-100" : "opacity-0"
              )}
              decoding="async"
              loading="lazy"
              onLoad={() => {
                setLoaded(true);
              }}
              src={previewSrc}
            />
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-background/25 transition-colors group-hover:bg-background/10">
            <span className="flex size-12 items-center justify-center rounded-full border border-primary/70 bg-background/80 text-primary shadow-md backdrop-blur-xs">
              <Play className="size-5 fill-current pl-0.5" />
            </span>
          </div>
          <Badge className="absolute right-2.5 bottom-2.5" variant="secondary">
            Video
          </Badge>
        </div>
      ) : (
        <img
          alt={item.alt}
          className={cn(
            "artist-card-media size-full object-cover transition-opacity duration-200",
            loaded ? "opacity-100" : "opacity-0"
          )}
          decoding="async"
          loading="lazy"
          onLoad={() => {
            setLoaded(true);
          }}
          src={item.src}
        />
      )}
    </button>
  );
};

export const ArtistGallery = ({ artistName, items }: ArtistGalleryProps) => {
  const [filter, setFilter] = useState<FilterTab>("all");
  const [showAll, setShowAll] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const photoCount = useMemo(
    () => items.filter((item) => item.type === "image").length,
    [items]
  );

  const videoCount = useMemo(
    () => items.filter((item) => item.type === "video").length,
    [items]
  );

  const filteredItems = useMemo(() => {
    if (filter === "all") {
      return items;
    }

    return items.filter((item) => item.type === filter);
  }, [filter, items]);

  const displayedItems = showAll
    ? filteredItems
    : filteredItems.slice(0, INITIAL_VISIBLE);

  const activeItem =
    activeIndex === null ? undefined : filteredItems[activeIndex];

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || filteredItems.length === 0) {
        return null;
      }

      return (prev - 1 + filteredItems.length) % filteredItems.length;
    });
  }, [filteredItems.length]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || filteredItems.length === 0) {
        return null;
      }

      return (prev + 1) % filteredItems.length;
    });
  }, [filteredItems.length]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (activeIndex === null) {
        return;
      }

      if (event.key === "ArrowLeft") {
        handlePrev();
      } else if (event.key === "ArrowRight") {
        handleNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, handleNext, handlePrev]);

  const handleTabChange = useCallback((value: string) => {
    if (value === "all" || value === "image" || value === "video") {
      setFilter(value);
      setShowAll(false);
      setActiveIndex(null);
    }
  }, []);

  return (
    <section
      aria-labelledby="portfolio-heading"
      className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <h2
            className="font-heading text-2xl font-medium tracking-tight sm:text-3xl"
            id="portfolio-heading"
          >
            Selected Work
          </h2>
          <p className="text-sm text-muted-foreground">
            {photoCount} tattoos
            {videoCount > 0 ? ` · ${videoCount} process videos` : ""}
          </p>
        </div>

        {videoCount > 0 ? (
          <Tabs onValueChange={handleTabChange} value={filter}>
            <TabsList>
              <TabsTrigger value="all">All ({items.length})</TabsTrigger>
              <TabsTrigger value="image">Photos ({photoCount})</TabsTrigger>
              <TabsTrigger value="video">Videos ({videoCount})</TabsTrigger>
            </TabsList>
          </Tabs>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {displayedItems.map((item, idx) => (
          <GalleryTile
            item={item}
            key={item.id}
            onSelect={() => {
              setActiveIndex(idx);
            }}
          />
        ))}
      </div>

      {filteredItems.length > INITIAL_VISIBLE && !showAll ? (
        <div className="flex justify-center pt-2">
          <Button
            onClick={() => {
              setShowAll(true);
            }}
            radius="pill"
            size="lg"
            type="button"
            variant="outline"
          >
            Show All {filteredItems.length} Pieces
          </Button>
        </div>
      ) : null}

      <Dialog
        onOpenChange={(open) => {
          if (!open) {
            setActiveIndex(null);
          }
        }}
        open={activeItem !== undefined}
      >
        <DialogContent size="wide">
          <DialogHeader>
            <DialogTitle>{artistName}</DialogTitle>
            <DialogDescription>
              {activeIndex === null
                ? ""
                : `Piece ${activeIndex + 1} of ${filteredItems.length}`}
            </DialogDescription>
          </DialogHeader>

          {activeItem === undefined ? null : (
            <div className="relative flex max-h-[70svh] items-center justify-center overflow-hidden rounded-lg bg-background">
              {activeItem.type === "video" ? (
                <video
                  autoPlay
                  className="max-h-[70svh] w-full object-contain"
                  controls
                  key={activeItem.src}
                  loop
                  muted
                  playsInline
                  poster={activeItem.poster}
                  preload="auto"
                >
                  <source src={activeItem.src} type="video/mp4" />
                  <track
                    kind="captions"
                    label="Visual tattoo process reel"
                    srcLang="en"
                  />
                </video>
              ) : (
                <img
                  alt={activeItem.alt}
                  className="max-h-[70svh] w-auto object-contain"
                  src={activeItem.src}
                />
              )}
            </div>
          )}

          {filteredItems.length > 1 || activeItem?.permalink !== undefined ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              {filteredItems.length > 1 ? (
                <Button
                  onClick={handlePrev}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <ChevronLeft data-icon="inline-start" />
                  <span>Previous</span>
                </Button>
              ) : (
                <span />
              )}

              {activeItem?.permalink === undefined ? null : (
                <Button
                  nativeButton={false}
                  render={
                    <a
                      aria-label="View this tattoo on Instagram"
                      href={activeItem.permalink}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  }
                  size="sm"
                  variant="ghost"
                >
                  <InstagramIcon data-icon="inline-start" />
                  <span>View on Instagram</span>
                  <ExternalLink data-icon="inline-end" />
                </Button>
              )}

              {filteredItems.length > 1 ? (
                <Button
                  onClick={handleNext}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <span>Next</span>
                  <ChevronRight data-icon="inline-end" />
                </Button>
              ) : (
                <span />
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
};
