import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Testimonial from "@/models/Testimonial";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { testimonialSchema } from "@/lib/validations/testimonial";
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
    const items = await Testimonial.find(filter)
      .sort({ displayOrder: 1, featured: -1, createdAt: -1 })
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

    const parsed = testimonialSchema.parse(await request.json());
    await connectDB();
    const created = await Testimonial.create(parsed);

    await logActivity({
      session: auth.session,
      action: "create",
      entityType: "testimonial",
      entityId: String(created._id),
      summary: `Added testimonial from "${created.customerName}"`,
    });

    revalidatePath("/");
    return ok(created, "Testimonial created.", 201, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
