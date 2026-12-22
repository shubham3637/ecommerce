import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Page from "@/models/Page";
import { getSessionFromRequest, requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { pageSchema } from "@/lib/validations/page";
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
    const scope = request.nextUrl.searchParams.get("scope");
    const isAdminQuery = scope === "admin";

    if (isAdminQuery) {
      const auth = await requireAdminApi(request, "viewer");
      if (auth.errorResponse) return auth.errorResponse;
    }

    const session = isAdminQuery ? true : Boolean(await getSessionFromRequest(request));
    const { page, limit, skip, search } = parsePaginationParams(
      request.nextUrl.searchParams
    );
    const status = request.nextUrl.searchParams.get("status");

    const filter: Record<string, unknown> = {};
    if (!session || !isAdminQuery) {
      filter.status = "published";
    } else if (status && status !== "all") {
      filter.status = status;
    }

    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ title: rx }, { slug: rx }, { summary: rx }];
    }

    const [items, total] = await Promise.all([
      Page.find(filter)
        .sort({ navOrder: 1, updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Page.countDocuments(filter),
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

    const body = await request.json();
    const parsed = pageSchema.parse(body);
    const slug = normalizeSlug(parsed.slug, parsed.title);
    if (!slug) return fail("A valid URL slug is required.", 422);

    const sections = parsed.sections
      .map((s, idx) => ({ ...s, order: idx }))
      .sort((a, b) => a.order - b.order);

    await connectDB();
    const created = await Page.create({ ...parsed, slug, sections });

    await logActivity({
      session: auth.session,
      action: parsed.status === "published" ? "publish" : "create",
      entityType: "page",
      entityId: String(created._id),
      summary: `Created page "${created.title}" (/${created.slug})`,
    });

    revalidatePath("/", "layout");
    return ok(created, "Page created successfully.", 201, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
