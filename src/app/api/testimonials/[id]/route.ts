import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Testimonial from "@/models/Testimonial";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { objectIdSchema } from "@/lib/validations/common";
import { updateTestimonialSchema } from "@/lib/validations/testimonial";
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

    const parsed = updateTestimonialSchema.parse(await request.json());
    await connectDB();
    const updated = await Testimonial.findByIdAndUpdate(
      id,
      { $set: parsed },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return fail("Testimonial not found.", 404);

    await logActivity({
      session: auth.session,
      action: "update",
      entityType: "testimonial",
      entityId: id,
      summary: `Updated testimonial from "${updated.customerName}"`,
    });

    revalidatePath("/");
    return ok(updated, "Testimonial updated.", 200, undefined, {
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
    const deleted = await Testimonial.findByIdAndDelete(id).lean();
    if (!deleted) return fail("Testimonial not found.", 404);

    await logActivity({
      session: auth.session,
      action: "delete",
      entityType: "testimonial",
      entityId: id,
      summary: `Deleted testimonial from "${deleted.customerName}"`,
    });

    revalidatePath("/");
    return ok(null, "Testimonial deleted.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
