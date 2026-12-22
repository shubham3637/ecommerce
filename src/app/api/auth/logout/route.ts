import { NextRequest } from "next/server";
import { AUTH_COOKIE_NAME } from "@/constants";
import { getAuthCookieOptions, getSessionFromRequest } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { logActivity } from "@/lib/activity";
import { fail, ok } from "@/lib/utils/api-response";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return fail("Invalid request origin.", 403);
  }

  const session = await getSessionFromRequest(request);
  if (session) {
    await logActivity({
      session,
      action: "logout",
      entityType: "auth",
      entityId: session.id,
      summary: `${session.name} signed out`,
    });
  }

  const response = ok(null, "Signed out successfully.", 200, undefined, {
    "Cache-Control": "no-store",
  });
  response.cookies.set(AUTH_COOKIE_NAME, "", getAuthCookieOptions(0, request));
  return response;
}
