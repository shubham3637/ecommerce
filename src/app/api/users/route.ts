import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { createUserSchema } from "@/lib/validations/user";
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
    const auth = await requireAdminApi(request, "admin");
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();
    const { page, limit, skip, search } = parsePaginationParams(
      request.nextUrl.searchParams
    );
    const role = request.nextUrl.searchParams.get("role");
    const status = request.nextUrl.searchParams.get("status");

    const filter: Record<string, unknown> = {};
    if (role && role !== "all") filter.role = role;
    if (status && status !== "all") filter.status = status;
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
    }

    const [items, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    return ok(items, undefined, 200, buildPagination(page, limit, total), {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) return fail("Invalid request origin.", 403);
    const auth = await requireAdminApi(request, "admin");
    if (auth.errorResponse) return auth.errorResponse;

    const parsed = createUserSchema.parse(await request.json());
    await connectDB();

    const user = await User.create(parsed);

    await logActivity({
      session: auth.session,
      action: "create",
      entityType: "user",
      entityId: String(user._id),
      summary: `Created user "${user.name}"`,
    });

    return ok(user, "User created successfully.", 201, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
