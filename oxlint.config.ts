import { defineConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import react from "ultracite/oxlint/react";
import shadcn from "ultracite/oxlint/shadcn";
import vitest from "ultracite/oxlint/vitest";

export default defineConfig({
  extends: [core, react, vitest, antiSlop, shadcn],
  ignorePatterns: [
    ...(core.ignorePatterns ?? []),
    ".wrangler/**",
    "worker-configuration.d.ts",
  ],
  jsPlugins: [...antiSlop.jsPlugins, ...shadcn.jsPlugins],
  options: { typeAware: true },
});
