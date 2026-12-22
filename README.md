# Bloodroot Tattoo Collective

Website for **Bloodroot Tattoo Collective** in Morgantown, WV, built on Cloudflare Workers Static Assets, Vite, React 19, shadcn/ui (`base-nova`), Tailwind CSS v4, and GSAP (`DrawSVGPlugin` + `ScrollTrigger`).

- **Staging URL:** <https://bloodrootwv.peacockery.studio>
- **Studio Address:** 1315 Airport Blvd, Building 2, Morgantown, WV 26505
- **Consent Form:** [InkedIn Studio Consent Form](https://link.inkedin.tools/widget/form/i9sPtInFOwsmfuBzlDfl)

## Resident Artists

- **Kelechi Ejimofor** ([@kelech](https://www.instagram.com/kelech/)) — `Kelechinks@gmail.com`
- **Alex Greene** ([@greenewitchtattoo](https://www.instagram.com/greenewitchtattoo/)) — `GreeneWitchTattoo@gmail.com`
- **Jameson Quinn** ([@inkbyjameson](https://www.instagram.com/inkbyjameson/)) — `InkByJameson@gmail.com` · [New Client Form](https://forms.gle/1NsvCjkU8yKuruf76)

## Architecture

- **Runtime & Hosting:** Cloudflare Workers Static Assets (`cloudflare.config.ts`, `worker/index.ts`)
- **Frontend:** React 19, TypeScript, Vite 8 (`@cloudflare/vite-plugin`), React Router DOM
- **Design System:** Tailwind CSS v4 (OKLCH dark botanical palette), shadcn/ui (`base-nova`, `@base-ui/react`, `cn`), Fraunces + Geist variable fonts
- **Motion:** GSAP (`DrawSVGPlugin` + `ScrollTrigger`) driving the botanical bloodroot `T` stem bloom and scroll-growing root tendrils, with full `prefers-reduced-motion` support
- **Quality Gates:** Ultracite (`oxlint` + `oxfmt` with `core`, `react`, `vitest`, `anti-slop`, and `shadcn` presets), TypeScript `tsc -b`, and Vitest (React + Cloudflare Workers pool)

## Project Structure

```text
src/
├── components/
│   ├── artists/      # ArtistCard, ArtistGallery (Tabs + accessible lightbox)
│   ├── hero/         # BloodrootHero + Illustrator vine/root vector geometry
│   ├── home/         # ArtistGrid, BookingSection
│   ├── icons/        # Studio icons
│   ├── layout/       # Header (+ mobile Sheet), Footer, Layout, ScrollToTop
│   ├── logo/         # BloodrootWordmark
│   └── ui/           # Official shadcn/ui base-nova primitives
├── data/             # Single source of truth for studio & artist metadata/media
├── pages/            # HomePage, ArtistPage, NotFoundPage
└── app.tsx           # Client router

worker/
├── index.ts          # Cloudflare Worker (health, JSON API errors and SPA asset fallback)
└── index.test.ts     # Workers runtime test

public/
├── artists/{kelechi,alex,jameson}/  # Normalized profiles and portfolio photos/videos
├── favicon.svg
└── og-image.png
```

## Development

```bash
pnpm install --frozen-lockfile # Install dependencies
pnpm dev            # Local Vite + Cloudflare Workers dev server
pnpm fix            # Format & auto-fix with Ultracite
pnpm check          # Generate types, run TypeScript, lint and tests, build and validate with cf
pnpm run deploy     # Build and deploy Worker to bloodrootwv.peacockery.studio
```
