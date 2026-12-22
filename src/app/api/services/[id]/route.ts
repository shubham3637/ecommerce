import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Service from "@/models/Service";
import { getSessionFromRequest, requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { updateServiceSchema } from "@/lib/validations/service";
import { sanitizeRichText } from "@/lib/sanitize";
import { normalizeSlug } from "@/lib/utils/slug";
import { logActivity } from "@/lib/activity";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await connectDB();

    const session = await getSessionFromRequest(request);
    const query: Record<string, unknown> = OBJECT_ID_RE.test(id)
      ? { _id: id }
      : { slug: id.toLowerCase() };
    if (!session) query.isActive = true;

    const item = await Service.findOne(query).lean();
    if (!item) return fail("Service not found.", 404);

    return ok(item);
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
    if (!OBJECT_ID_RE.test(id)) return fail("Invalid service ID.", 400);

    const parsed = updateServiceSchema.parse(await request.json());
    const update: Record<string, unknown> = { ...parsed };
    if (parsed.slug !== undefined) {
      update.slug = normalizeSlug(parsed.slug, parsed.title);
    }
    if (parsed.description !== undefined) {
      update.description = sanitizeRichText(parsed.description);
    }

    await connectDB();
    const updated = await Service.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return fail("Service not found.", 404);

    await logActivity({
      session: auth.session,
      action: "update",
      entityType: "service",
      entityId: id,
      summary: `Updated service "${updated.title}"`,
    });

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath(`/services/${updated.slug}`);
    return ok(updated, "Service updated.", 200, undefined, {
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
    if (!OBJECT_ID_RE.test(id)) return fail("Invalid service ID.", 400);

    await connectDB();
    const deleted = await Service.findByIdAndDelete(id).lean();
    if (!deleted) return fail("Service not found.", 404);

    await logActivity({
      session: auth.session,
      action: "delete",
      entityType: "service",
      entityId: id,
      summary: `Deleted service "${deleted.title}"`,
    });

    revalidatePath("/");
    revalidatePath("/services");
    return ok(null, "Service deleted.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
