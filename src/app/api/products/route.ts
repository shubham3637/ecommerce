import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import Product from "@/models/Product";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { productSchema } from "@/lib/validations/product";
import { sanitizeRichText } from "@/lib/sanitize";
import { normalizeSlug } from "@/lib/utils/slug";
import { logActivity } from "@/lib/activity";
import {
  buildPagination,
  fail,
  handleApiError,
  ok,
  parsePaginationParams,
} from "@/lib/utils/api-response";
import { escapeRegex } from "@/lib/utils/format";

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const isAdminQuery = request.nextUrl.searchParams.get("scope") === "admin";
    if (isAdminQuery) {
      const auth = await requireAdminApi(request, "viewer");
      if (auth.errorResponse) return auth.errorResponse;
    }

    const { page, limit, skip, search, sort } = parsePaginationParams(
      request.nextUrl.searchParams
    );
    const status = request.nextUrl.searchParams.get("status");
    const categoryParam = request.nextUrl.searchParams.get("category");
    const featured = request.nextUrl.searchParams.get("featured");

    const filter: Record<string, unknown> = {};
    if (!isAdminQuery) {
      filter.status = "published";
    } else if (status && status !== "all") {
      filter.status = status;
    }

    if (featured === "true") filter.featured = true;

    if (categoryParam && categoryParam !== "all") {
      if (/^[0-9a-fA-F]{24}$/.test(categoryParam)) {
        filter.category = categoryParam;
      } else {
        const cat = await Category.findOne({ slug: categoryParam.toLowerCase() })
          .select("_id")
          .lean();
        filter.category = cat ? cat._id : null;
      }
    }

    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      const matchingCats = await Category.find({ name: rx, isActive: true })
        .select("_id")
        .lean();
      const catIds = matchingCats.map((c) => c._id);
      filter.$or = [
        { name: rx },
        { sku: rx },
        { shortDescription: rx },
        ...(catIds.length > 0 ? [{ category: { $in: catIds } }] : []),
      ];
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      "-createdAt": { createdAt: -1 },
      createdAt: { createdAt: 1 },
      price: { price: 1 },
      "-price": { price: -1 },
      name: { name: 1 },
      "-name": { name: -1 },
    };
    const mongoSort = sortMap[sort] || { createdAt: -1 };

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .sort(mongoSort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return ok(
      items,
      undefined,
      200,
      buildPagination(page, limit, total),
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

    const parsed = productSchema.parse(await request.json());
    const slug = normalizeSlug(parsed.slug || "", parsed.name);
    if (!slug) return fail("A valid product slug is required.", 422);

    await connectDB();
    const created = await Product.create({
      ...parsed,
      slug,
      description: sanitizeRichText(parsed.description),
      category: parsed.category || null,
    });

    await logActivity({
      session: auth.session,
      action: parsed.status === "published" ? "publish" : "create",
      entityType: "product",
      entityId: String(created._id),
      summary: `Created product "${created.name}"`,
    });

    revalidatePath("/");
    revalidatePath("/products");
    return ok(created, "Product created successfully.", 201, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
