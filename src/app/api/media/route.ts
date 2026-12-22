import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Media from "@/models/Media";
import { requireAdminApi } from "@/lib/auth";
import {
  buildPagination,
  handleApiError,
  ok,
  parsePaginationParams,
} from "@/lib/utils/api-response";
import { escapeRegex } from "@/lib/utils/format";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdminApi(request, "viewer");
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();
    const { page, limit, skip, search } = parsePaginationParams(
      request.nextUrl.searchParams
    );
    const folder = (request.nextUrl.searchParams.get("folder") || "").trim();

    const filter: Record<string, unknown> = {};
    if (folder && folder !== "all") filter.folder = folder;
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ originalName: rx }, { alt: rx }, { filename: rx }];
    }

    const [items, total] = await Promise.all([
      Media.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Media.countDocuments(filter),
    ]);

    return ok(items, undefined, 200, buildPagination(page, limit, total), {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
