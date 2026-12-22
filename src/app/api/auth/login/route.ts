import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Admin from "@/models/Admin";
import {
  getAuthCookieOptions,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validations/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifySameOrigin } from "@/lib/csrf";
import { logActivity } from "@/lib/activity";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";
import { AUTH_COOKIE_NAME } from "@/constants";

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) {
      return fail("Invalid request origin.", 403);
    }

    const ip = getClientIp(request);
    const rate = checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return fail(
        `Too many login attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
        429,
        undefined,
        { "Retry-After": String(rate.retryAfterSeconds) }
      );
    }

    const body = await request.json();
    const parsed = loginSchema.parse(body);

    await connectDB();

    const admin = await Admin.findOne({ email: parsed.email }).select(
      "+passwordHash"
    );
    if (!admin) {
      return fail("Invalid email or password.", 401);
    }

    if (admin.status !== "active") {
      return fail("This admin account has been deactivated.", 403);
    }

    const valid = await verifyPassword(parsed.password, admin.passwordHash);
    if (!valid) {
      return fail("Invalid email or password.", 401);
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const sessionPayload = {
      id: String(admin._id),
      email: admin.email,
      name: admin.name,
      role: admin.role,
      avatar: admin.avatar || "",
    };

    const token = await signSessionToken(sessionPayload);

    await logActivity({
      session: sessionPayload,
      action: "login",
      entityType: "auth",
      entityId: sessionPayload.id,
      summary: `${admin.name} signed in to the Admin Panel`,
    });

    const response = ok(
      { user: sessionPayload },
      "Signed in successfully.",
      200,
      undefined,
      { "Cache-Control": "no-store" }
    );
    response.cookies.set(
      AUTH_COOKIE_NAME,
      token,
      getAuthCookieOptions(undefined, request)
    );
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
