import { NextRequest } from "next/server";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Verifies same-origin for state-changing requests (defense-in-depth alongside SameSite cookies).
 * Allows requests with no Origin/Referer header (e.g., server-to-server / curl API tests)
 * while rejecting cross-origin browser requests from untrusted domains.
 */
export function verifySameOrigin(request: NextRequest): boolean {
  if (SAFE_METHODS.has(request.method.toUpperCase())) return true;

  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const originUrl = new URL(origin);
    const requestHost =
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      request.nextUrl.host;

    if (originUrl.host === requestHost) return true;

    const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (configuredUrl) {
      const siteUrl = new URL(configuredUrl);
      if (originUrl.origin === siteUrl.origin) return true;
    }

    return false;
  } catch {
    return false;
  }
}
