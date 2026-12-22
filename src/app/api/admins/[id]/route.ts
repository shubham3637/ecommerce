import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Admin from "@/models/Admin";
import { hashPassword, requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { objectIdSchema } from "@/lib/validations/common";
import { updateAdminSchema } from "@/lib/validations/user";
import { logActivity } from "@/lib/activity";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifySameOrigin(request)) return fail("Invalid request origin.", 403);
    const auth = await requireAdminApi(request, "super_admin");
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    objectIdSchema.parse(id);

    const parsed = updateAdminSchema.parse(await request.json());
    const update: Record<string, unknown> = {};
    if (parsed.name !== undefined) update.name = parsed.name;
    if (parsed.email !== undefined) update.email = parsed.email;
    if (parsed.role !== undefined) update.role = parsed.role;
    if (parsed.status !== undefined) update.status = parsed.status;
    if (parsed.avatar !== undefined) update.avatar = parsed.avatar;
    if (parsed.password) {
      update.passwordHash = await hashPassword(parsed.password);
    }

    await connectDB();
    const updated = await Admin.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    )
      .select("-passwordHash")
      .lean();
    if (!updated) return fail("Admin account not found.", 404);

    await logActivity({
      session: auth.session,
      action: "update",
      entityType: "admin",
      entityId: id,
      summary: `Updated admin account "${updated.email}"`,
    });

    return ok(updated, "Admin updated.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifySameOrigin(request)) return fail("Invalid request origin.", 403);
    const auth = await requireAdminApi(request, "super_admin");
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    objectIdSchema.parse(id);

    if (auth.session.id === id) {
      return fail("You cannot delete your own active admin account.", 400);
    }

    await connectDB();
    const deleted = await Admin.findByIdAndDelete(id).select("-passwordHash").lean();
    if (!deleted) return fail("Admin account not found.", 404);

    await logActivity({
      session: auth.session,
      action: "delete",
      entityType: "admin",
      entityId: id,
      summary: `Deleted admin account "${deleted.email}"`,
    });

    return ok(null, "Admin deleted.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
