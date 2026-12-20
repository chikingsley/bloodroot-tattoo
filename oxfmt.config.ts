import { defineConfig } from "oxfmt";
import ultracite from "ultracite/oxfmt";

export default defineConfig({
  ...ultracite,
  ignorePatterns: [
    ...(ultracite.ignorePatterns ?? []),
    ".wrangler/**",
    "worker-configuration.d.ts",
  ],
  sortTailwindcss: {
    ...ultracite.sortTailwindcss,
    stylesheet: "./src/index.css",
  },
});
