# Bloodroot Tattoo Collective

Website for **Bloodroot Tattoo Collective** in Morgantown, WV, built on Cloudflare Workers Static Assets, Vite, React 19, shadcn/ui (`base-nova`), and Tailwind CSS v4.

- **Live URL:** <https://bloodrootwv.com>
- **Studio Address:** 1315 Airport Blvd, Building 2, Morgantown, WV 26505
- **Consent Form:** [InkedIn Studio Consent Form](https://link.inkedin.tools/widget/form/i9sPtInFOwsmfuBzlDfl)

## Architecture

- **Frontend (`src/`)**: React 19 + React Router v7 + Tailwind CSS v4 + official shadcn/ui (`base-nova` / `@base-ui/react`, `cn`) with a static vector SVG wordmark (`BloodrootWordmark`), artist portfolio pages (`/artist/kelechi`, `/artist/alex`, `/artist/jameson`, `/artist/rocky`), and a studio FAQ page (`/faq`).
- **Worker (`worker/index.ts`)**: Serves `/api/health` (`{"environment":"production","status":"ok"}`), `/api/portfolio/:slug` and `/media/*` (backed by Cloudflare R2 bucket `bloodroot-tattoo-media` with immutable caching and HTTP byte-range support), JSON 404s for unknown `/api/*` routes, and delegates SPA assets via `env.ASSETS`.
- **Static & Synced Assets (`public/`, `scripts/sync-instagram.py`)**: Artist portraits (WebP), curated tattoo photos and process reels, plus an incremental, shortcode- and SHA-256-hash-checked daily GMK sync (`bloodroot-ig-sync.timer`) that mirrors new Instagram posts into R2 and performs zero writes when nothing changed.

## Development

```bash
pnpm install --frozen-lockfile # Install dependencies
pnpm dev            # Local Vite + Cloudflare Workers dev server
pnpm fix            # Format & auto-fix with Ultracite
pnpm check          # Generate types, run TypeScript, lint and tests, build and validate with cf
pnpm run deploy     # Build and deploy Worker to bloodrootwv.com
```
