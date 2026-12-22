import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Enquiry from "@/models/Enquiry";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createEnquirySchema } from "@/lib/validations/enquiry";
import { sanitizePlainText } from "@/lib/sanitize";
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
    const auth = await requireAdminApi(request, "viewer");
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();
    const { page, limit, skip, search } = parsePaginationParams(
      request.nextUrl.searchParams
    );
    const status = request.nextUrl.searchParams.get("status");

    const filter: Record<string, unknown> = {};
    if (status && status !== "all") filter.status = status;
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ name: rx }, { email: rx }, { subject: rx }, { message: rx }];
    }

    const [items, total] = await Promise.all([
      Enquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Enquiry.countDocuments(filter),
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

    const ip = getClientIp(request);
    const rate = checkRateLimit(`enquiry:${ip}`, 8, 10 * 60 * 1000);
    if (!rate.allowed) {
      return fail(
        `Too many submissions. Please wait ${rate.retryAfterSeconds} seconds before trying again.`,
        429,
        undefined,
        { "Retry-After": String(rate.retryAfterSeconds) }
      );
    }

    const body = await request.json();
    const parsed = createEnquirySchema.parse(body);

    await connectDB();
    const created = await Enquiry.create({
      name: sanitizePlainText(parsed.name),
      email: parsed.email,
      phone: sanitizePlainText(parsed.phone),
      subject: sanitizePlainText(parsed.subject),
      message: sanitizePlainText(parsed.message),
      source: sanitizePlainText(parsed.source || "website"),
      referenceId: sanitizePlainText(parsed.referenceId || ""),
      status: "new",
    });

    return ok(
      { id: String(created._id) },
      "Thank you! Your enquiry has been received. Our team will respond shortly.",
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}
