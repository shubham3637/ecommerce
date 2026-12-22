import { NextRequest, NextResponse } from "next/server";
import { jwtVerify, SignJWT } from "jose";

const AUTH_COOKIE_NAME = "admin_session";
const GATE_COOKIE_NAME = "admin_gate";

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      return new Uint8Array();
    }
    return new TextEncoder().encode("dev-only-insecure-fallback-change-me");
  }
  return new TextEncoder().encode(secret);
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hasValidGateCookie(request: NextRequest): Promise<boolean> {
  const gateToken = request.cookies.get(GATE_COOKIE_NAME)?.value;
  if (!gateToken) return false;
  try {
    const secret = getSecret();
    if (secret.byteLength === 0) return false;
    const { payload } = await jwtVerify(gateToken, secret, {
      algorithms: ["HS256"],
    });
    return payload.gate === "ok";
  } catch {
    return false;
  }
}

async function signGateCookie(): Promise<string> {
  return new SignJWT({ gate: "ok" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getSecret());
}

function stealthNotFound(request: NextRequest) {
  return NextResponse.rewrite(new URL("/not-found", request.url), {
    status: 404,
    headers: {
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "no-store",
    },
  });
}

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  // Check active authenticated admin session JWT
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  let isAuthenticated = false;
  if (token) {
    try {
      const secret = getSecret();
      if (secret.byteLength > 0) {
        await jwtVerify(token, secret, { algorithms: ["HS256"] });
        isAuthenticated = true;
      }
    } catch {
      isAuthenticated = false;
    }
  }

  // Authenticated admins always have full access to /admin/*
  if (isAuthenticated) {
    if (pathname === "/admin/login") {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // Optional secret gate: hide /admin and /admin/login behind ADMIN_ACCESS_KEY (returns 404 otherwise)
  const accessKey = process.env.ADMIN_ACCESS_KEY?.trim();
  if (accessKey) {
    const suppliedKey = searchParams.get("key")?.trim() || "";
    if (suppliedKey && constantTimeEqual(suppliedKey, accessKey)) {
      const cleanUrl = new URL("/admin/login", request.url);
      const nextParam = searchParams.get("next");
      if (nextParam && nextParam.startsWith("/admin")) {
        cleanUrl.searchParams.set("next", nextParam);
      }
      const gateJwt = await signGateCookie();
      const response = NextResponse.redirect(cleanUrl);
      const isHttps =
        (request.headers.get("x-forwarded-proto") ||
          request.nextUrl.protocol.replace(":", "")) === "https";
      response.cookies.set(GATE_COOKIE_NAME, gateJwt, {
        httpOnly: true,
        secure: isHttps,
        sameSite: "lax",
        path: "/admin",
        maxAge: 60 * 60 * 24,
      });
      return response;
    }

    const gateValid = await hasValidGateCookie(request);
    if (!gateValid) {
      return stealthNotFound(request);
    }
  }

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const loginUrl = new URL("/admin/login", request.url);
  if (pathname !== "/admin" && pathname !== "/admin/dashboard") {
    loginUrl.searchParams.set("next", pathname);
  }
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*"],
};
