import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Admin from "@/models/Admin";
import { hashPassword, requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { createAdminSchema } from "@/lib/validations/user";
import { logActivity } from "@/lib/activity";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdminApi(request, "admin");
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();
    const admins = await Admin.find()
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .lean();

    return ok(admins, undefined, 200, undefined, { "Cache-Control": "no-store" });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) return fail("Invalid request origin.", 403);
    const auth = await requireAdminApi(request, "super_admin");
    if (auth.errorResponse) return auth.errorResponse;

    const parsed = createAdminSchema.parse(await request.json());
    const passwordHash = await hashPassword(parsed.password);

    await connectDB();
    const created = await Admin.create({
      name: parsed.name,
      email: parsed.email,
      passwordHash,
      role: parsed.role,
      status: parsed.status,
      avatar: parsed.avatar || "",
    });

    await logActivity({
      session: auth.session,
      action: "create",
      entityType: "admin",
      entityId: String(created._id),
      summary: `Created admin account "${created.email}" (${created.role})`,
    });

    return ok(
      {
        _id: created._id,
        name: created.name,
        email: created.email,
        role: created.role,
        status: created.status,
        avatar: created.avatar,
        createdAt: created.createdAt,
      },
      "Admin account created.",
      201,
      undefined,
      { "Cache-Control": "no-store" }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
