import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { blogSchema } from "@/lib/validations/blog";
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

    const { page, limit, skip, search } = parsePaginationParams(
      request.nextUrl.searchParams
    );
    const status = request.nextUrl.searchParams.get("status");
    const categoryParam = request.nextUrl.searchParams.get("category");
    const tag = request.nextUrl.searchParams.get("tag");

    const filter: Record<string, unknown> = {};
    if (!isAdminQuery) {
      filter.status = "published";
    } else if (status && status !== "all") {
      filter.status = status;
    }

    if (tag) filter.tags = tag;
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
      filter.$or = [{ title: rx }, { excerpt: rx }, { tags: rx }];
    }

    const [items, total] = await Promise.all([
      Blog.find(filter)
        .populate("category", "name slug")
        .sort(isAdminQuery ? { updatedAt: -1 } : { publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Blog.countDocuments(filter),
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

    const parsed = blogSchema.parse(await request.json());
    const slug = normalizeSlug(parsed.slug || "", parsed.title);
    if (!slug) return fail("A valid blog slug is required.", 422);

    const publishedAt =
      parsed.status === "published"
        ? parsed.publishedAt
          ? new Date(parsed.publishedAt)
          : new Date()
        : null;

    await connectDB();
    const created = await Blog.create({
      ...parsed,
      slug,
      content: sanitizeRichText(parsed.content),
      authorName: parsed.authorName || auth.session.name,
      authorId: auth.session.id,
      category: parsed.category || null,
      publishedAt,
    });

    await logActivity({
      session: auth.session,
      action: parsed.status === "published" ? "publish" : "create",
      entityType: "blog",
      entityId: String(created._id),
      summary: `Created blog post "${created.title}"`,
    });

    revalidatePath("/blog");
    return ok(created, "Blog post created successfully.", 201, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
