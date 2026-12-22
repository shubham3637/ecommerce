import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import {
  AUTH_COOKIE_NAME,
  ROLE_HIERARCHY,
  SESSION_MAX_AGE_SECONDS,
} from "@/constants";
import type { AdminRole, SessionPayload } from "@/types";
import { fail } from "@/lib/utils/api-response";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "JWT_SECRET environment variable must be set (minimum 16 characters) in production."
      );
    }
    // Ephemeral dev-only warning fallback so local builds don't crash if unconfigured during typecheck
    return new TextEncoder().encode("dev-only-insecure-fallback-change-me");
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export async function signSessionToken(
  payload: Omit<SessionPayload, "iat" | "exp">
): Promise<string> {
  return new SignJWT({
    id: payload.id,
    email: payload.email,
    name: payload.name,
    role: payload.role,
    avatar: payload.avatar || "",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.id !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }
    return {
      id: payload.id,
      email: payload.email,
      name: payload.name,
      role: payload.role as AdminRole,
      avatar: typeof payload.avatar === "string" ? payload.avatar : "",
      exp: payload.exp,
      iat: payload.iat,
    };
  } catch {
    return null;
  }
}

export async function getSessionFromCookies(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getSessionFromRequest(
  request: NextRequest
): Promise<SessionPayload | null> {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function hasRole(userRole: AdminRole, requiredMinRole: AdminRole): boolean {
  return (ROLE_HIERARCHY[userRole] ?? 0) >= (ROLE_HIERARCHY[requiredMinRole] ?? 99);
}

export async function requireAdminApi(
  request: NextRequest,
  minRole: AdminRole = "viewer"
): Promise<
  | { session: SessionPayload; errorResponse: null }
  | { session: null; errorResponse: ReturnType<typeof fail> }
> {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return {
      session: null,
      errorResponse: fail("Authentication required. Please sign in.", 401),
    };
  }
  if (!hasRole(session.role, minRole)) {
    return {
      session: null,
      errorResponse: fail("You do not have permission to perform this action.", 403),
    };
  }
  return { session, errorResponse: null };
}

export function getAuthCookieOptions(
  maxAge = SESSION_MAX_AGE_SECONDS,
  request?: NextRequest
) {
  const isHttps = request
    ? (request.headers.get("x-forwarded-proto") ||
        request.nextUrl.protocol.replace(":", "")) === "https"
    : (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://");
  return {
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
