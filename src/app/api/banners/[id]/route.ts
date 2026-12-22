import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Banner from "@/models/Banner";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { objectIdSchema } from "@/lib/validations/common";
import { updateBannerSchema } from "@/lib/validations/banner";
import { logActivity } from "@/lib/activity";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifySameOrigin(request)) return fail("Invalid request origin.", 403);
    const auth = await requireAdminApi(request, "editor");
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    objectIdSchema.parse(id);

    const parsed = updateBannerSchema.parse(await request.json());
    await connectDB();

    const updated = await Banner.findByIdAndUpdate(
      id,
      { $set: parsed },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return fail("Banner not found.", 404);

    await logActivity({
      session: auth.session,
      action: "update",
      entityType: "banner",
      entityId: id,
      summary: `Updated banner "${updated.heading}"`,
    });

    revalidatePath("/");
    return ok(updated, "Banner updated.", 200, undefined, {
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
    const deleted = await Banner.findByIdAndDelete(id).lean();
    if (!deleted) return fail("Banner not found.", 404);

    await logActivity({
      session: auth.session,
      action: "delete",
      entityType: "banner",
      entityId: id,
      summary: `Deleted banner "${deleted.heading}"`,
    });

    revalidatePath("/");
    return ok(null, "Banner deleted.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
