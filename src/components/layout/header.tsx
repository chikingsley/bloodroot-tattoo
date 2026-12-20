import { ExternalLink, Menu } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { BloodrootWordmark } from "@/components/logo/bloodroot-wordmark";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { STUDIO } from "@/data/studio";
import { cn } from "@/lib/utils";

const SCROLL_REVEAL_PX = 120;

export const Header = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > SCROLL_REVEAL_PX);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const navigateToSection = useCallback(
    (sectionId: string) => {
      setMobileOpen(false);

      if (pathname === "/") {
        document
          .querySelector(`#${sectionId}`)
          ?.scrollIntoView({ behavior: "smooth" });

        return;
      }

      void navigate(`/#${sectionId}`);
    },
    [navigate, pathname]
  );

  const showElevatedBar = !isHome || scrolled;

  return (
    <header
      className={cn(
        "safe-top fixed inset-x-0 top-0 z-40 transition-colors duration-200",
        showElevatedBar
          ? "border-b border-border bg-background/85 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          aria-label="Bloodroot Tattoo Collective home"
          className={cn(
            "press-feedback flex items-center text-foreground transition-opacity duration-200",
            isHome && !scrolled ? "opacity-90" : "opacity-100"
          )}
          to="/"
        >
          <BloodrootWordmark className="h-8 w-auto sm:h-9" />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          <button
            className="cursor-pointer text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            onClick={() => {
              navigateToSection("artists-section");
            }}
            type="button"
          >
            Artists
          </button>
          <button
            className="cursor-pointer text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            onClick={() => {
              navigateToSection("booking");
            }}
            type="button"
          >
            How to Book
          </button>
          <a
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            href={STUDIO.consentFormUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            <span>Consent Form</span>
            <ExternalLink className="size-3.5" />
          </a>
          <Button
            onClick={() => {
              navigateToSection("booking");
            }}
            radius="pill"
            size="sm"
            type="button"
          >
            Book Appointment
          </Button>
        </nav>

        <div className="md:hidden">
          <Sheet onOpenChange={setMobileOpen} open={mobileOpen}>
            <SheetTrigger
              render={
                <Button
                  aria-label="Open navigation menu"
                  size="icon"
                  variant="ghost"
                />
              }
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader className="text-left">
                <SheetTitle>{STUDIO.name}</SheetTitle>
                <SheetDescription>{STUDIO.cityState}</SheetDescription>
              </SheetHeader>
              <Separator />
              <nav aria-label="Mobile" className="flex flex-col gap-2 px-4">
                <Button
                  className="justify-start"
                  nativeButton={false}
                  onClick={() => {
                    setMobileOpen(false);
                  }}
                  render={<Link aria-label="Home" to="/" />}
                  size="lg"
                  variant="ghost"
                >
                  Home
                </Button>
                <Button
                  className="justify-start"
                  onClick={() => {
                    navigateToSection("artists-section");
                  }}
                  size="lg"
                  type="button"
                  variant="ghost"
                >
                  Meet Our Artists
                </Button>
                <Button
                  className="justify-start"
                  onClick={() => {
                    navigateToSection("booking");
                  }}
                  size="lg"
                  type="button"
                  variant="ghost"
                >
                  How to Book &amp; Directions
                </Button>
                <Button
                  className="justify-start"
                  nativeButton={false}
                  onClick={() => {
                    setMobileOpen(false);
                  }}
                  render={
                    <a
                      aria-label="Open Studio Consent Form"
                      href={STUDIO.consentFormUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  }
                  size="lg"
                  variant="ghost"
                >
                  <span>Consent Form</span>
                  <ExternalLink data-icon="inline-end" />
                </Button>
              </nav>
              <div className="mt-auto px-4 pb-4">
                <Button
                  className="w-full"
                  onClick={() => {
                    navigateToSection("booking");
                  }}
                  radius="pill"
                  size="lg"
                  type="button"
                >
                  Book Appointment
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
