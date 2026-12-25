const STUDIO_PROFILE_PATH = "/api/studio";
const STUDIO_PROFILE_KEY = "studio/profile.json";
const PORTFOLIO_PREFIX = "/api/portfolio/";
const MEDIA_PREFIX = "/media/";
const SLUG_PATTERN = /^[a-z0-9-]+$/u;
const MEDIA_KEY_PATTERN = /^artists\/[a-z0-9-]+\/[a-zA-Z0-9._-]+$/u;
const BYTE_RANGE_PATTERN = /^bytes=(?<start>\d+)-(?<end>\d*)$/u;

const guessContentType = (key: string): string => {
  if (key.endsWith(".webp")) {
    return "image/webp";
  }

  if (key.endsWith(".jpg") || key.endsWith(".jpeg")) {
    return "image/jpeg";
  }

  if (key.endsWith(".png")) {
    return "image/png";
  }

  if (key.endsWith(".mp4")) {
    return "video/mp4";
  }

  return "application/octet-stream";
};

const parseByteRange = (
  header: string | null,
  totalSize: number
): {
  readonly end: number;
  readonly length: number;
  readonly offset: number;
} | null => {
  if (header === null || totalSize <= 0) {
    return null;
  }

  const match = BYTE_RANGE_PATTERN.exec(header.trim());
  const rawStart = match?.groups?.start;
  const rawEnd = match?.groups?.end;

  if (rawStart === undefined || rawEnd === undefined) {
    return null;
  }

  const start = Math.trunc(Number(rawStart));

  const end =
    rawEnd === ""
      ? totalSize - 1
      : Math.min(Math.trunc(Number(rawEnd)), totalSize - 1);

  if (
    Number.isNaN(start) ||
    Number.isNaN(end) ||
    start > end ||
    start >= totalSize
  ) {
    return null;
  }

  return {
    end,
    length: end - start + 1,
    offset: start,
  };
};

const handleStudioProfile = async (env: Env): Promise<Response> => {
  const object = await env.MEDIA.get(STUDIO_PROFILE_KEY);

  if (!object) {
    return Response.json(
      { synced: false, updatedAt: null },
      {
        headers: {
          "Cache-Control": "public, max-age=60, s-maxage=300",
        },
      }
    );
  }

  const headers = new Headers();
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set(
    "Cache-Control",
    "public, max-age=300, s-maxage=600, stale-while-revalidate=3600"
  );
  headers.set("ETag", object.httpEtag);

  return new Response(object.body, { headers, status: 200 });
};

const handlePortfolioManifest = async (
  slug: string,
  env: Env
): Promise<Response> => {
  if (!SLUG_PATTERN.test(slug)) {
    return Response.json({ error: "Invalid artist slug" }, { status: 400 });
  }

  const object = await env.MEDIA.get(`artists/${slug}/manifest.json`);

  if (!object) {
    return Response.json(
      { items: [], slug, updatedAt: null },
      {
        headers: {
          "Cache-Control": "public, max-age=60, s-maxage=300",
        },
      }
    );
  }

  const headers = new Headers();
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set(
    "Cache-Control",
    "public, max-age=120, s-maxage=300, stale-while-revalidate=3600"
  );
  headers.set("ETag", object.httpEtag);

  return new Response(object.body, { headers, status: 200 });
};

const handleMediaObject = async (
  request: Request,
  key: string,
  env: Env
): Promise<Response> => {
  if (!MEDIA_KEY_PATTERN.test(key)) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  if (request.method === "HEAD") {
    const head = await env.MEDIA.head(key);

    if (!head) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }

    const headers = new Headers();
    headers.set("Accept-Ranges", "bytes");
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    headers.set("Content-Length", String(head.size));
    headers.set(
      "Content-Type",
      head.httpMetadata?.contentType ?? guessContentType(key)
    );
    headers.set("ETag", head.httpEtag);

    return new Response(null, { headers, status: 200 });
  }

  const rangeHeader = request.headers.get("range");

  if (rangeHeader !== null) {
    const head = await env.MEDIA.head(key);

    if (!head) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }

    const parsed = parseByteRange(rangeHeader, head.size);

    if (!parsed) {
      return new Response(null, {
        headers: { "Content-Range": `bytes */${head.size}` },
        status: 416,
      });
    }

    const slice = await env.MEDIA.get(key, {
      range: { length: parsed.length, offset: parsed.offset },
    });

    if (!slice) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }

    const headers = new Headers();
    headers.set("Accept-Ranges", "bytes");
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    headers.set("Content-Length", String(parsed.length));
    headers.set(
      "Content-Range",
      `bytes ${parsed.offset}-${parsed.end}/${head.size}`
    );
    headers.set(
      "Content-Type",
      slice.httpMetadata?.contentType ?? guessContentType(key)
    );
    headers.set("ETag", slice.httpEtag);

    return new Response(slice.body, { headers, status: 206 });
  }

  const object = await env.MEDIA.get(key);

  if (!object) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const headers = new Headers();
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", "public, max-age=31536000, immutable");
  headers.set("Content-Length", String(object.size));
  headers.set(
    "Content-Type",
    object.httpMetadata?.contentType ?? guessContentType(key)
  );
  headers.set("ETag", object.httpEtag);

  return new Response(object.body, { headers, status: 200 });
};

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === "/api/health") {
      return Response.json({ environment: env.ENVIRONMENT, status: "ok" });
    }

    if (pathname === STUDIO_PROFILE_PATH) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return Response.json({ error: "Method not allowed" }, { status: 405 });
      }

      return await handleStudioProfile(env);
    }

    if (pathname.startsWith(PORTFOLIO_PREFIX)) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return Response.json({ error: "Method not allowed" }, { status: 405 });
      }

      const slug = pathname.slice(PORTFOLIO_PREFIX.length);

      return await handlePortfolioManifest(slug, env);
    }

    if (pathname.startsWith(MEDIA_PREFIX)) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return Response.json({ error: "Method not allowed" }, { status: 405 });
      }

      const key = pathname.slice(MEDIA_PREFIX.length);

      return await handleMediaObject(request, key, env);
    }

    if (pathname === "/api" || pathname.startsWith("/api/")) {
      return Response.json({ error: "Unknown API route" }, { status: 404 });
    }

    return await env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
