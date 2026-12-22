import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { categorySchema } from "@/lib/validations/product";
import { normalizeSlug } from "@/lib/utils/slug";
import { logActivity } from "@/lib/activity";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const isAdminQuery = request.nextUrl.searchParams.get("scope") === "admin";
    if (isAdminQuery) {
      const auth = await requireAdminApi(request, "viewer");
      if (auth.errorResponse) return auth.errorResponse;
    }

    const type = request.nextUrl.searchParams.get("type");
    const filter: Record<string, unknown> = isAdminQuery ? {} : { isActive: true };
    if (type && ["product", "blog", "service"].includes(type)) {
      filter.type = type;
    }

    const items = await Category.find(filter)
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    return ok(
      items,
      undefined,
      200,
      undefined,
      isAdminQuery ? { "Cache-Control": "no-store" } : undefined
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) return fail("Invalid request origin.", 403);
    const auth = await requireAdminApi(request, "editor");
    if (auth.errorResponse) return auth.errorResponse;

    const parsed = categorySchema.parse(await request.json());
    const slug = normalizeSlug(parsed.slug || "", parsed.name);
    if (!slug) return fail("A valid category slug is required.", 422);

    await connectDB();
    const created = await Category.create({ ...parsed, slug });

    await logActivity({
      session: auth.session,
      action: "create",
      entityType: "category",
      entityId: String(created._id),
      summary: `Created category "${created.name}" (${created.type})`,
    });

    revalidatePath("/products");
    revalidatePath("/blog");
    return ok(created, "Category created successfully.", 201, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
