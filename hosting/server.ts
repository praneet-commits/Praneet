// Worker entry for the public site. Copy to app/src/server.ts in the hosting project, with the
// production build's index.html as app/src/shell.html and the rest of dist/ in app/public/.
// Serves the site and passes bookings through to the existing booking system.
import shell from "./shell.html?raw";
import { applySecurityHeaders } from "./lib/security-headers.server";

const BACKEND = "https://garage-club-perth.festivemarch64.chatgpt.site";
const POSTS = new Set(["/api/requests", "/api/enquiries", "/api/application", "/api/track"]);
const PAGES = /^\/(?:$|(?:cars|occasions)(?:\/[\w-]+)?$|(?:how-it-works|questions|contact|list-your-car|terms|privacy|refunds)$)/;
const STAFF = /^\/(?:admin|owner|booking)(?:\/|$)/;
const LIMIT = 110 * 1024 * 1024; // 12 photos at 8 MB each, plus the form

const fail = (error: string, status: number) => Response.json({ error }, { status });

async function backend(request: Request, url: URL) {
  const headers = new Headers();
  const type = request.headers.get("content-type");
  if (type) headers.set("content-type", type);
  const res = await fetch(BACKEND + url.pathname, {
    method: request.method,
    headers,
    body: request.method === "POST" ? request.body : undefined,
    redirect: "manual",
  });
  const out = new Headers();
  for (const h of ["content-type", "cache-control", "etag"]) {
    const v = res.headers.get(h);
    if (v) out.set(h, v);
  }
  return new Response(res.body, { status: res.status, headers: out });
}

async function route(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const read = request.method === "GET" || request.method === "HEAD";

  if (path.startsWith("/api/")) {
    if (path === "/api/catalog" && read) return backend(request, url);
    if (!POSTS.has(path)) return fail("Not found", 404);
    if (request.method !== "POST") return fail("Method not allowed", 405);
    // Forms only come from this site, never from another one.
    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin) return fail("Forbidden", 403);
    if (Number(request.headers.get("content-length")) > LIMIT) return fail("Those photos are too large. Try fewer.", 413);
    return backend(request, url);
  }
  if (!read) return new Response("Method not allowed", { status: 405 });
  if (/^\/[\w-]+\.(?:webp|jpe?g|png)$/.test(path)) return backend(request, url);
  // Staff pages still live on the original site. Booking links carry a token, so keep the full path.
  if (STAFF.test(path)) return Response.redirect(BACKEND + path + url.search, 302);
  if (path === "/robots.txt") return new Response("User-agent: *\nAllow: /\n", { headers: { "content-type": "text/plain" } });
  if (path.length > 1 && path.endsWith("/")) return Response.redirect(url.origin + path.replace(/\/+$/, "") + url.search, 301);

  return new Response(shell.replace('content="/share.jpg"', `content="${url.origin}/share.jpg"`), {
    status: PAGES.test(path) ? 200 : 404,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" },
  });
}

export default {
  async fetch(request: Request) {
    try {
      return applySecurityHeaders(await route(request));
    } catch (error) {
      console.error(error);
      return applySecurityHeaders(fail("Garage Club is not responding. Try again in a minute.", 502));
    }
  },
};
