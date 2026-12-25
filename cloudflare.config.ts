import { bindings, defineConfig } from "cf/config";

import * as entrypoint from "./worker/index.ts" with { type: "cf-worker" };

export default defineConfig(({ mode }) => ({
  worker: {
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api", "/api/*", "/media/*"],
    },
    compatibilityDate: "2026-12-22",
    compatibilityFlags: ["nodejs_compat"],
    domains: ["bloodrootwv.com", "www.bloodrootwv.com"],
    entrypoint,
    env: {
      ASSETS: bindings.assets(),
      ENVIRONMENT: bindings.text(mode ?? "development"),
      MEDIA: bindings.r2({ name: "bloodroot-tattoo-media" }),
    },
    name: "bloodroot-tattoo",
    observability: {
      enabled: true,
      logs: { headSamplingRate: 1 },
      redactQueryString: true,
      traces: { enabled: true, headSamplingRate: 0.01 },
    },
    previewUrls: false,
    workersDev: false,
  },
}));
