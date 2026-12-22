import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import ActivityLog from "@/models/ActivityLog";
import { requireAdminApi } from "@/lib/auth";
import {
  buildPagination,
  handleApiError,
  ok,
  parsePaginationParams,
} from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdminApi(request, "viewer");
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();
    const { page, limit, skip } = parsePaginationParams(
      request.nextUrl.searchParams
    );

    const [items, total] = await Promise.all([
      ActivityLog.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ActivityLog.countDocuments(),
    ]);

    return ok(items, undefined, 200, buildPagination(page, limit, total), {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
