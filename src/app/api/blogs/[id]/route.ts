import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Blog from "@/models/Blog";
import { getSessionFromRequest, requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { updateBlogSchema } from "@/lib/validations/blog";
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
    if (!session) query.status = "published";

    const item = await Blog.findOne(query)
      .populate("category", "name slug")
      .lean();
    if (!item) return fail("Blog post not found.", 404);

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
    if (!OBJECT_ID_RE.test(id)) return fail("Invalid blog ID.", 400);

    const parsed = updateBlogSchema.parse(await request.json());
    await connectDB();
    const existing = await Blog.findById(id).lean();
    if (!existing) return fail("Blog post not found.", 404);

    const update: Record<string, unknown> = { ...parsed };
    if (parsed.slug !== undefined) {
      update.slug = normalizeSlug(parsed.slug, parsed.title || existing.title);
    }
    if (parsed.content !== undefined) {
      update.content = sanitizeRichText(parsed.content);
    }
    if (parsed.status === "published" && !existing.publishedAt && !parsed.publishedAt) {
      update.publishedAt = new Date();
    }
    if (parsed.publishedAt) {
      update.publishedAt = new Date(parsed.publishedAt);
    }

    const updated = await Blog.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    )
      .populate("category", "name slug")
      .lean();

    await logActivity({
      session: auth.session,
      action: parsed.status === "published" ? "publish" : "update",
      entityType: "blog",
      entityId: id,
      summary: `Updated blog post "${updated?.title}"`,
    });

    revalidatePath("/blog");
    if (updated?.slug) revalidatePath(`/blog/${updated.slug}`);
    return ok(updated, "Blog post updated.", 200, undefined, {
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
    if (!OBJECT_ID_RE.test(id)) return fail("Invalid blog ID.", 400);

    await connectDB();
    const deleted = await Blog.findByIdAndDelete(id).lean();
    if (!deleted) return fail("Blog post not found.", 404);

    await logActivity({
      session: auth.session,
      action: "delete",
      entityType: "blog",
      entityId: id,
      summary: `Deleted blog post "${deleted.title}"`,
    });

    revalidatePath("/blog");
    return ok(null, "Blog post deleted.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
