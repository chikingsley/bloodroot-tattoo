import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

export const NotFoundPage = () => (
  <section className="flex min-h-[70svh] flex-col items-center justify-center gap-6 px-4 pt-24 pb-16 text-center">
    <p className="font-mono text-xs tracking-widest text-primary uppercase">
      404 &bull; Not Found
    </p>
    <h1 className="font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
      Page Not Found
    </h1>
    <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
      The artist or page you&apos;re looking for isn&apos;t here. Head back to
      Bloodroot Tattoo Collective to explore our resident artists.
    </p>
    <Button
      nativeButton={false}
      render={<Link aria-label="Return Home" to="/" />}
      radius="pill"
      size="lg"
    >
      <ArrowLeft data-icon="inline-start" />
      <span>Return Home</span>
    </Button>
  </section>
);
