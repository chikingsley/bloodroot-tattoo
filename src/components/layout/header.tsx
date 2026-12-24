import { cn } from "cn";
import { ExternalLink, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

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

const SCROLL_REVEAL_PX = 12;

const HOME_SECTIONS = [
  {
    label: "Artists",
    mobileLabel: "Meet Our Artists",
    to: "/#artists-section",
  },
  {
    label: "How to Book",
    mobileLabel: "How to Book & Directions",
    to: "/#booking",
  },
] as const;

const Navigation = ({
  mobile = false,
  onNavigate,
}: {
  readonly mobile?: boolean;
  readonly onNavigate?: () => void;
}) => {
  const itemClass = mobile
    ? "flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 font-medium text-foreground transition-colors hover:bg-accent aria-[current=page]:text-primary"
    : "inline-flex items-center gap-1.5 font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-primary";

  return (
    <nav
      aria-label={mobile ? "Mobile" : "Primary"}
      className={
        mobile
          ? "flex flex-col gap-2 px-4 text-sm"
          : "hidden items-center gap-5 text-sm md:flex lg:gap-6"
      }
    >
      {mobile ? (
        <Link className={itemClass} onClick={onNavigate} to="/">
          Home
        </Link>
      ) : null}
      {HOME_SECTIONS.map(({ label, mobileLabel, to }) => (
        <Link className={itemClass} key={to} onClick={onNavigate} to={to}>
          {mobile ? mobileLabel : label}
        </Link>
      ))}
      <NavLink className={itemClass} onClick={onNavigate} to="/faq">
        FAQ
      </NavLink>
      <a
        className={itemClass}
        href={STUDIO.consentFormUrl}
        onClick={onNavigate}
        rel="noopener noreferrer"
        target="_blank"
      >
        <span>Consent Form</span>
        <ExternalLink className="size-3.5" />
      </a>
      <Button
        className={mobile ? "mt-5 w-full" : undefined}
        nativeButton={false}
        radius="pill"
        render={<Link onClick={onNavigate} to="/#booking" />}
        size={mobile ? "lg" : "sm"}
      >
        Book Appointment
      </Button>
    </nav>
  );
};

export const Header = () => {
  const { pathname } = useLocation();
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

  const showElevatedBar = !isHome || scrolled;

  return (
    <header
      className={cn(
        "safe-top fixed inset-x-0 top-0 z-40 transition-colors duration-200",
        showElevatedBar
          ? "border-b border-border bg-background/95 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          aria-label="Bloodroot Tattoo Collective home"
          className="press-feedback flex items-center text-foreground"
          to="/"
        >
          <BloodrootWordmark className="h-8 w-auto sm:h-9" />
        </Link>

        <Navigation />

        <div className="md:hidden">
          <Sheet onOpenChange={setMobileOpen} open={mobileOpen}>
            <SheetTrigger
              render={
                <Button
                  aria-label="Open navigation menu"
                  size="icon-lg"
                  variant="ghost"
                />
              }
            >
              <Menu />
            </SheetTrigger>
            <SheetContent className="overflow-y-auto" side="right">
              <SheetHeader className="mr-8 text-left">
                <SheetTitle>{STUDIO.name}</SheetTitle>
                <SheetDescription>{STUDIO.cityState}</SheetDescription>
              </SheetHeader>
              <Separator />
              <Navigation
                mobile
                onNavigate={() => {
                  setMobileOpen(false);
                }}
              />
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
