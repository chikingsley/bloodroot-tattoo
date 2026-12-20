# Cloudflare web rules

- Use upstream Vite with the Cloudflare Vite plugin. Do not switch to Vite+ without verifying its Worker-environment behavior and Cloudflare test-plugin compatibility against the current releases.
- Ultracite with Oxlint/Oxfmt is the single formatting/linting lane. Extend its core, React, Vitest, anti-slop, and shadcn presets; keep type-aware linting enabled. TypeScript owns the separate type-check gate. Run `pnpm fix` after edits.
- Use shadcn components backed by Base UI (`base-nova`) and the official `cn` package (`import { cn } from "cn"` instead of `clsx` + `tailwind-merge`). Keep copied components in `src/components/ui`; application composition stays outside that directory. Never hand-roll UI primitives; add components with the pinned CLI (`pnpm ui:add <component>`) and read the `shadcn` skill (`/home/simon/.agents/skills/shadcn/SKILL.md`) when adding, theming, or composing UI.
- The Ultracite shadcn preset (`@shadcn/lint`) and `anti-slop` preset check design-system and code-quality rules in the same lint pass. Prefer component variants and OKLCH theme tokens in `src/index.css`; avoid raw palette colors, inline styles, and decorative unclipped border/accent strips. Keep the upstream `src/components/ui` exceptions instead of suppressing application checks.
- Follow the `emil-design-eng` and `mobile-native` skills for interactive web UI and touch/mobile polish; inspect mobile and desktop rendered screenshots before handoff when visual changes are made.
- Deploy new sites with Workers Static Assets. Keep API routes under `/api` and list them in `assets.run_worker_first` so SPA fallback cannot mask them.
- Use generated Wrangler binding types and rerun `pnpm cf:types` after config or Wrangler upgrades. Do not put secrets or real resource IDs in source.
- Keep React tests under `src` and Worker-runtime tests under `worker`. The Worker lane must use Cloudflare's Vitest plugin and the real Wrangler config. Keep Vitest on a version supported by that plugin; do not suppress peer errors.
- Run `pnpm check` before handoff. Build and dry-run results do not prove a deployment, custom domain, browser flow, or live binding.
