export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === "/api/health") {
      return Response.json({ environment: env.ENVIRONMENT, status: "ok" });
    }

    if (pathname === "/api" || pathname.startsWith("/api/")) {
      return Response.json({ error: "Unknown API route" }, { status: 404 });
    }

    return await env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
