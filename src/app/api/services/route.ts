import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Service from "@/models/Service";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { serviceSchema } from "@/lib/validations/service";
import { sanitizeRichText } from "@/lib/sanitize";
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

    const filter = isAdminQuery ? {} : { isActive: true };
    const items = await Service.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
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

    const parsed = serviceSchema.parse(await request.json());
    const slug = normalizeSlug(parsed.slug || "", parsed.title);
    if (!slug) return fail("A valid service slug is required.", 422);

    await connectDB();
    const created = await Service.create({
      ...parsed,
      slug,
      description: sanitizeRichText(parsed.description),
    });

    await logActivity({
      session: auth.session,
      action: "create",
      entityType: "service",
      entityId: String(created._id),
      summary: `Created service "${created.title}"`,
    });

    revalidatePath("/");
    revalidatePath("/services");
    return ok(created, "Service created successfully.", 201, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
