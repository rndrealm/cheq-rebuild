import { handler } from "@/lib/convex";

// Better Auth builds its URLs (Google's redirect URI included) from the host
// this handler forwards, which it takes from the request URL. Behind the dev
// proxy (portless) that URL is localhost:<port>, so it's rebuilt from the
// forwarded host and protocol the proxy sends. Better Auth only accepts hosts
// on its allowlist (convex/auth.ts), so a forged header gets nowhere.
async function withPublicUrl(request: Request) {
  const host = request.headers.get("x-forwarded-host");
  const url = new URL(request.url);
  if (!host || url.host === host) return request;
  url.host = host;
  const proto = request.headers.get("x-forwarded-proto");
  if (proto === "http" || proto === "https") url.protocol = `${proto}:`;
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  return new Request(url, {
    method: request.method,
    headers: request.headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    redirect: "manual",
  });
}

export async function GET(request: Request) {
  return handler.GET(await withPublicUrl(request));
}

export async function POST(request: Request) {
  return handler.POST(await withPublicUrl(request));
}
