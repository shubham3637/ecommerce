import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Enquiry from "@/models/Enquiry";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { objectIdSchema } from "@/lib/validations/common";
import { updateEnquirySchema } from "@/lib/validations/enquiry";
import { sanitizePlainText } from "@/lib/sanitize";
import { logActivity } from "@/lib/activity";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi(request, "viewer");
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    objectIdSchema.parse(id);

    await connectDB();
    const item = await Enquiry.findById(id).lean();
    if (!item) return fail("Enquiry not found.", 404);

    return ok(item, undefined, 200, undefined, { "Cache-Control": "no-store" });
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
    const auth = await requireAdminApi(request, "editor");
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    objectIdSchema.parse(id);

    const parsed = updateEnquirySchema.parse(await request.json());
    const update: Record<string, unknown> = {};
    if (parsed.status !== undefined) update.status = parsed.status;
    if (parsed.internalNotes !== undefined) {
      update.internalNotes = sanitizePlainText(parsed.internalNotes);
    }

    await connectDB();
    const updated = await Enquiry.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return fail("Enquiry not found.", 404);

    await logActivity({
      session: auth.session,
      action: "update",
      entityType: "enquiry",
      entityId: id,
      summary: `Updated enquiry from "${updated.name}" (${updated.status})`,
    });

    return ok(updated, "Enquiry updated.", 200, undefined, {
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
    const deleted = await Enquiry.findByIdAndDelete(id).lean();
    if (!deleted) return fail("Enquiry not found.", 404);

    await logActivity({
      session: auth.session,
      action: "delete",
      entityType: "enquiry",
      entityId: id,
      summary: `Deleted enquiry from "${deleted.name}"`,
    });

    return ok(null, "Enquiry deleted.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
