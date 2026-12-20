import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { AppRoutes } from "@/app";
import { ARTISTS } from "@/data/artists";
import { STUDIO } from "@/data/studio";

const renderRoute = (path: string): string =>
  renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>
  );

describe("Bloodroot Tattoo Collective routes", () => {
  it("renders studio branding, consent form, and map directions without stale placeholders", () => {
    const markup = renderRoute("/");

    expect(markup).toContain("Bloodroot Tattoo Collective");
    expect(markup).toContain(STUDIO.consentFormUrl);
    expect(markup).toContain(STUDIO.googleMapsUrl);
    expect(markup).toContain("maps.apple.com");
    expect(markup).not.toContain("304-555-1234");
  });

  it("renders all three resident artists with verified contact emails", () => {
    const markup = renderRoute("/");

    for (const artist of ARTISTS) {
      expect(markup).toContain(artist.email);
    }

    expect(markup).not.toContain("bloodroottattoo.com");
  });

  it("renders Jameson's portfolio page with his live new client contact form", () => {
    const markup = renderRoute("/artist/jameson");

    expect(markup).toContain("Jameson");
    expect(markup).toContain("https://forms.gle/1NsvCjkU8yKuruf76");
    expect(markup).toContain("/artists/jameson/portfolio/tattoo-001.jpg");
  });

  it("renders the 404 page for unknown artist slugs", () => {
    const markup = renderRoute("/artist/does-not-exist");

    expect(markup).toContain("Page Not Found");
  });
});
