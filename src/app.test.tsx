import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { AppRoutes } from "@/app";
import { BookingSection } from "@/components/home/booking-section";
import { Footer } from "@/components/layout/footer";
import { StudioProfileProvider } from "@/context/studio-profile";
import { ARTISTS } from "@/data/artists";
import { STUDIO } from "@/data/studio";

const renderRoute = (path: string): string =>
  renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>
  );

describe("Bloodroot Tattoo Collective routes", () => {
  it("uses the centered static vector wordmark and studio consent form", () => {
    const markup = renderRoute("/");

    expect(markup).toContain(STUDIO.consentFormUrl);
    expect(markup).toContain('viewBox="388 878 1283 302"');
    expect(markup).toContain("translate(81.16 0)");
    expect(markup).not.toContain("/bloodroot-logo.jpg");
    expect(markup).not.toContain("vine-stem-mask");
  });

  it("links the pin and both address lines in the booking section and footer", () => {
    const markup = renderRoute("/");

    const addresses = markup
      .split("</a>")
      .filter((link) => link.includes(STUDIO.addressLine1));

    expect(addresses).toHaveLength(2);

    for (const address of addresses) {
      expect(address).toContain(STUDIO.googleMapsUrl);
      expect(address).toContain("cid=2353006030271681097");
      expect(address).toContain(STUDIO.addressLine2);
      expect(address).toContain("lucide-map-pin");
    }

    expect(markup).toContain("maps.apple.com");
  });

  it("lists all four artist profiles", () => {
    const markup = renderRoute("/");

    expect(ARTISTS).toHaveLength(4);

    for (const artist of ARTISTS) {
      expect(markup).toContain(`/artist/${artist.slug}`);
      expect(markup).toContain(artist.profileImage);
    }
  });

  it("shows all four booking emails", () => {
    const markup = renderRoute("/");

    expect(markup).toContain("mailto:Kelechinks@gmail.com");
    expect(markup).toContain("mailto:GreeneWitchTattoo@gmail.com");
    expect(markup).toContain("mailto:InkByJameson@gmail.com");
    expect(markup).toContain("mailto:rockylovetattoos@gmail.com");
  });

  it.each(["/", "/artist/jameson"])(
    "links the new client form on %s",
    (path) => {
      const markup = renderRoute(path);

      expect(markup).toContain("Jameson");
      expect(markup).toContain("New client form");
      expect(markup).toContain("https://forms.gle/1NsvCjkU8yKuruf76");
    }
  );

  it.each(["/", "/artist/rocky"])(
    "shows Rocky’s photo, bio and links on %s",
    (path) => {
      const markup = renderRoute(path);

      expect(markup).toContain("Rocky");
      expect(markup).toContain("/artists/rocky/profile.webp");
      expect(markup).toContain(
        "Interested in animals, whimsical imagery, neo-traditional, traditional, ornamental, and blackwork."
      );
      expect(markup).toContain("https://www.instagram.com/rockylovetattoos/");
      expect(markup).toContain("https://rockylove.com/");
    }
  );

  it("renders both Jameson and Rocky galleries", () => {
    const rockyMarkup = renderRoute("/artist/rocky");

    expect(renderRoute("/artist/jameson")).toContain(
      "/artists/jameson/portfolio/tattoo-001.jpg"
    );
    expect(rockyMarkup).toContain("/artists/rocky/portfolio/tattoo-009.jpg");
    expect(rockyMarkup).not.toContain("Rocky Love");
  });

  it("directs Rocky bookings to email and keeps Instagram for browsing", () => {
    const markup = renderRoute("/artist/rocky");

    expect(markup).toContain("mailto:rockylovetattoos@gmail.com");
    expect(markup).toContain("https://www.rockylove.com/contact");
    expect(markup).toContain("she/they");
    expect(markup).toContain("Kimmy");
    expect(markup).not.toContain("Book on Instagram");
  });

  it("renders seven FAQ entries with booking and flash-event policies", () => {
    const markup = renderRoute("/faq");

    expect(markup.match(/data-slot="accordion-trigger"/gu)).toHaveLength(7);
    expect(markup).toContain("Bloodroot keeps their books open year-round");
    expect(markup).not.toContain("BloodRoot");
    expect(markup).toContain("except during special tattoo flash events");
  });

  it("includes deposit and age policies on the FAQ page", () => {
    const markup = renderRoute("/faq");

    expect(markup).toContain("All deposits are nonrefundable.");
    expect(markup).toContain("18 or older, including guests");
  });

  it("includes advice about preparing, packing, and dressing for an appointment", () => {
    const markup = renderRoute("/faq");

    expect(markup).toContain("gentle, fragrance-free lotion");
    expect(markup).toContain("refillable bottle");
    expect(markup).toContain("a tank top works well for an upper arm tattoo");
  });

  it.each([
    "/",
    "/faq",
    "/unknown",
    ...ARTISTS.map(({ slug }) => `/artist/${slug}`),
  ])("links to the FAQ without publishing a phone number on %s", (path) => {
    const markup = renderRoute(path);
    const visibleText = markup.replaceAll(/<[^>]+>/gu, " ");

    expect(markup).toContain('href="/faq"');
    expect(markup).not.toContain("tel:");
    expect(markup).not.toContain("mailto:undefined");
    expect(visibleText).not.toMatch(/\b\d{3}[-. ]\d{3}[-. ]\d{4}\b/u);
  });

  it("renders a clickable studio phone link when synced from Google Places", () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/"]}>
        <StudioProfileProvider
          initialProfile={{
            ...STUDIO,
            phone: "(304) 241-1234",
            phoneHref: "tel:+13042411234",
          }}
        >
          <BookingSection />
          <Footer />
        </StudioProfileProvider>
      </MemoryRouter>
    );

    expect(markup).toContain('href="tel:+13042411234"');
    expect(markup).toContain("(304) 241-1234");
  });

  it("renders the 404 page for unknown artist slugs", () => {
    const markup = renderRoute("/artist/does-not-exist");

    expect(markup).toContain("Page Not Found");
  });
});
