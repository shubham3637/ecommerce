import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Admin from "@/models/Admin";
import { getSessionFromRequest } from "@/lib/auth";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return fail("Not authenticated.", 401, undefined, {
        "Cache-Control": "no-store",
      });
    }

    await connectDB();
    const admin = await Admin.findById(session.id).select(
      "name email role status avatar lastLoginAt"
    );
    if (!admin || admin.status !== "active") {
      return fail("Account not found or inactive.", 401, undefined, {
        "Cache-Control": "no-store",
      });
    }

    return ok(
      {
        user: {
          id: String(admin._id),
          name: admin.name,
          email: admin.email,
          role: admin.role,
          avatar: admin.avatar || "",
          lastLoginAt: admin.lastLoginAt,
        },
      },
      undefined,
      200,
      undefined,
      { "Cache-Control": "no-store" }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
