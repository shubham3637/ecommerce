import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { getSessionFromRequest, requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { updateProductSchema } from "@/lib/validations/product";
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

    const item = await Product.findOne(query)
      .populate("category", "name slug")
      .lean();
    if (!item) return fail("Product not found.", 404);

    return ok(
      item,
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
    if (!OBJECT_ID_RE.test(id)) return fail("Invalid product ID.", 400);

    const parsed = updateProductSchema.parse(await request.json());
    const update: Record<string, unknown> = { ...parsed };
    if (parsed.slug !== undefined) {
      update.slug = normalizeSlug(parsed.slug, parsed.name);
    }
    if (parsed.description !== undefined) {
      update.description = sanitizeRichText(parsed.description);
    }
    if (parsed.category === "") update.category = null;

    await connectDB();
    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    )
      .populate("category", "name slug")
      .lean();
    if (!updated) return fail("Product not found.", 404);

    await logActivity({
      session: auth.session,
      action: parsed.status === "published" ? "publish" : "update",
      entityType: "product",
      entityId: id,
      summary: `Updated product "${updated.name}"`,
    });

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${updated.slug}`);
    return ok(updated, "Product updated.", 200, undefined, {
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
    if (!OBJECT_ID_RE.test(id)) return fail("Invalid product ID.", 400);

    await connectDB();
    const deleted = await Product.findByIdAndDelete(id).lean();
    if (!deleted) return fail("Product not found.", 404);

    await logActivity({
      session: auth.session,
      action: "delete",
      entityType: "product",
      entityId: id,
      summary: `Deleted product "${deleted.name}"`,
    });

    revalidatePath("/");
    revalidatePath("/products");
    return ok(null, "Product deleted.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
