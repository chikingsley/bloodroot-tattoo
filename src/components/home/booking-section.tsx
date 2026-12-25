import {
  CalendarClock,
  Compass,
  ExternalLink,
  FileCheck2,
  MapPin,
  Phone,
} from "lucide-react";

import { StudioAddress } from "@/components/layout/studio-address";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useStudioProfile } from "@/context/studio-profile";

const BOOKING_STEPS = [
  {
    description:
      "Explore our artists’ profiles and recent work to find the style that fits your piece.",
    step: "01",
    title: "Choose Your Artist",
  },
  {
    description:
      "Share your idea, placement, size, and references with your artist. Use Jameson’s new client form or email Rocky for bookings. Contact Kelechi and Alex by email or Instagram.",
    step: "02",
    title: "Inquire Directly",
  },
  {
    description:
      "Before your session, complete our digital studio consent form so check-in is smooth when you arrive.",
    step: "03",
    title: "Complete Consent Form",
  },
] as const;

export const BookingSection = () => {
  const studio = useStudioProfile();

  return (
    <section
      aria-labelledby="booking-heading"
      className="scroll-mt-20 border-t border-border/60 bg-card/30 py-20 sm:py-24"
      id="booking"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-xs font-medium tracking-widest text-primary uppercase">
            Appointments &amp; Studio Info
          </p>
          <h2
            className="font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl"
            id="booking-heading"
          >
            How Booking Works
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {studio.hoursPolicy} {studio.bookingNote}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {BOOKING_STEPS.map((item) => (
            <Card key={item.step}>
              <CardHeader>
                <span className="font-mono text-xs font-medium tracking-widest text-primary">
                  STEP {item.step}
                </span>
                <CardTitle>{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card variant="accent">
            <CardHeader>
              <div className="flex items-center gap-2 text-primary">
                <FileCheck2 className="size-5" />
                <span className="text-xs font-medium tracking-wider uppercase">
                  Required Before Your Session
                </span>
              </div>
              <CardTitle size="lg">Studio Consent Form</CardTitle>
              <CardDescription>
                Fill out your digital release form online ahead of your
                appointment.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Completing your consent form beforehand saves time at the shop
                and lets your artist focus straight on stencil placement and
                setup.
              </p>
            </CardContent>
            <CardFooter>
              <Button
                nativeButton={false}
                render={
                  <a
                    aria-label="Open Studio Consent Form"
                    href={studio.consentFormUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  />
                }
                size="lg"
              >
                <span>Open Consent Form</span>
                <ExternalLink data-icon="inline-end" />
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-primary">
                <CalendarClock className="size-5" />
                <span className="text-xs font-medium tracking-wider uppercase">
                  Visit the Studio
                </span>
              </div>
              <CardTitle size="lg">Morgantown Studio</CardTitle>
              <StudioAddress className="text-base" />
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Located near Morgantown Municipal Airport. Appointment-only
                private collective—watch{" "}
                <a
                  className="text-foreground underline decoration-primary/60 underline-offset-4 transition-colors hover:text-primary"
                  href={studio.instagramUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {studio.instagramHandle}
                </a>{" "}
                for special tattoo flash event dates.
              </p>
            </CardContent>
            <CardFooter>
              <div className="flex flex-wrap gap-3">
                <Button
                  nativeButton={false}
                  render={
                    <a
                      aria-label="Open Bloodroot Tattoo Collective in Google Maps"
                      href={studio.googleMapsUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  }
                  size="default"
                  variant="outline"
                >
                  <MapPin data-icon="inline-start" />
                  <span>Google Maps</span>
                </Button>
                <Button
                  nativeButton={false}
                  render={
                    <a
                      aria-label="Open Bloodroot Tattoo Collective in Apple Maps"
                      href={studio.appleMapsUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  }
                  size="default"
                  variant="outline"
                >
                  <Compass data-icon="inline-start" />
                  <span>Apple Maps</span>
                </Button>
                {studio.phone !== undefined &&
                studio.phoneHref !== undefined ? (
                  <Button
                    nativeButton={false}
                    render={
                      <a
                        aria-label={`Call ${studio.name} at ${studio.phone}`}
                        href={studio.phoneHref}
                      />
                    }
                    size="default"
                    variant="outline"
                  >
                    <Phone data-icon="inline-start" />
                    <span>{studio.phone}</span>
                  </Button>
                ) : null}
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </section>
  );
};
