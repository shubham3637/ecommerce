import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import Product from "@/models/Product";
import Blog from "@/models/Blog";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { objectIdSchema } from "@/lib/validations/common";
import { updateCategorySchema } from "@/lib/validations/product";
import { normalizeSlug } from "@/lib/utils/slug";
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

    const parsed = updateCategorySchema.parse(await request.json());
    const update: Record<string, unknown> = { ...parsed };
    if (parsed.slug !== undefined) {
      update.slug = normalizeSlug(parsed.slug, parsed.name);
    }

    await connectDB();
    const updated = await Category.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return fail("Category not found.", 404);

    await logActivity({
      session: auth.session,
      action: "update",
      entityType: "category",
      entityId: id,
      summary: `Updated category "${updated.name}"`,
    });

    revalidatePath("/products");
    revalidatePath("/blog");
    return ok(updated, "Category updated.", 200, undefined, {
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
    const deleted = await Category.findByIdAndDelete(id).lean();
    if (!deleted) return fail("Category not found.", 404);

    await Promise.all([
      Product.updateMany({ category: id }, { $set: { category: null } }),
      Blog.updateMany({ category: id }, { $set: { category: null } }),
    ]);

    await logActivity({
      session: auth.session,
      action: "delete",
      entityType: "category",
      entityId: id,
      summary: `Deleted category "${deleted.name}"`,
    });

    revalidatePath("/products");
    revalidatePath("/blog");
    return ok(null, "Category deleted.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
