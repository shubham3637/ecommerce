import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Page from "@/models/Page";
import { getSessionFromRequest, requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { updatePageSchema } from "@/lib/validations/page";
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

    const isObjectId = OBJECT_ID_RE.test(id);
    const session = await getSessionFromRequest(request);
    const query: Record<string, unknown> = isObjectId ? { _id: id } : { slug: id.toLowerCase() };
    if (!session) query.status = "published";

    const page = await Page.findOne(query).lean();
    if (!page) return fail("Page not found.", 404);

    return ok(
      page,
      undefined,
      200,
      undefined,
      session ? { "Cache-Control": "no-store" } : undefined
    );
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
    if (!OBJECT_ID_RE.test(id)) return fail("Invalid page ID.", 400);

    const parsed = updatePageSchema.parse(await request.json());
    const update: Record<string, unknown> = { ...parsed };
    if (parsed.slug !== undefined) {
      const slug = normalizeSlug(parsed.slug, parsed.title);
      if (!slug) return fail("A valid URL slug is required.", 422);
      update.slug = slug;
    }
    if (parsed.sections !== undefined) {
      update.sections = parsed.sections.map((s, idx) => ({ ...s, order: idx }));
    }

    await connectDB();
    const updated = await Page.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return fail("Page not found.", 404);

    await logActivity({
      session: auth.session,
      action: parsed.status === "published" ? "publish" : "update",
      entityType: "page",
      entityId: id,
      summary: `Updated page "${updated.title}"`,
    });

    revalidatePath("/", "layout");
    revalidatePath(`/${updated.slug}`);
    return ok(updated, "Page updated successfully.", 200, undefined, {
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
    if (!OBJECT_ID_RE.test(id)) return fail("Invalid page ID.", 400);

    await connectDB();
    const page = await Page.findById(id).lean();
    if (!page) return fail("Page not found.", 404);
    if (page.isSystem) {
      return fail("System pages cannot be deleted. You can edit or unpublish them instead.", 400);
    }

    await Page.findByIdAndDelete(id);

    await logActivity({
      session: auth.session,
      action: "delete",
      entityType: "page",
      entityId: id,
      summary: `Deleted page "${page.title}"`,
    });

    revalidatePath("/", "layout");
    return ok(null, "Page deleted successfully.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
