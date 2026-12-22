import { defineConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import react from "ultracite/oxlint/react";
import shadcn from "ultracite/oxlint/shadcn";
import vitest from "ultracite/oxlint/vitest";

export default defineConfig({
  env: core.env,
  extends: [core, react, vitest, shadcn, antiSlop],
  ignorePatterns: [
    ...(core.ignorePatterns ?? []),
    ".cloudflare/**",
    ".wrangler/**",
  ],
  jsPlugins: [...shadcn.jsPlugins, ...antiSlop.jsPlugins],
  options: { typeAware: true },
  // Keep shadcn's generated declarations and locally formatted arrow components.
  overrides: [
    {
      files: ["src/components/ui/**/*.tsx"],
      rules: {
        "func-style": ["error", "declaration", { allowArrowFunctions: true }],
      },
    },
  ],
});
