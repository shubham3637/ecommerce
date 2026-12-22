import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { objectIdSchema } from "@/lib/validations/common";
import { updateUserSchema } from "@/lib/validations/user";
import { logActivity } from "@/lib/activity";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi(request, "admin");
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    objectIdSchema.parse(id);

    await connectDB();
    const user = await User.findById(id).lean();
    if (!user) return fail("User not found.", 404);

    return ok(user, undefined, 200, undefined, { "Cache-Control": "no-store" });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifySameOrigin(request)) return fail("Invalid request origin.", 403);
    const auth = await requireAdminApi(request, "admin");
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    objectIdSchema.parse(id);

    const parsed = updateUserSchema.parse(await request.json());
    await connectDB();

    const updated = await User.findByIdAndUpdate(
      id,
      { $set: parsed },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return fail("User not found.", 404);

    await logActivity({
      session: auth.session,
      action: "update",
      entityType: "user",
      entityId: id,
      summary: `Updated user "${updated.name}"`,
    });

    return ok(updated, "User updated successfully.", 200, undefined, {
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
    const auth = await requireAdminApi(request, "admin");
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    objectIdSchema.parse(id);

    await connectDB();
    const deleted = await User.findByIdAndDelete(id).lean();
    if (!deleted) return fail("User not found.", 404);

    await logActivity({
      session: auth.session,
      action: "delete",
      entityType: "user",
      entityId: id,
      summary: `Deleted user "${deleted.name}"`,
    });

    return ok(null, "User deleted successfully.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
