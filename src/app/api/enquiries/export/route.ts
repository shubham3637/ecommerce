import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Enquiry from "@/models/Enquiry";
import { requireAdminApi } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { handleApiError } from "@/lib/utils/api-response";
import { toCsv } from "@/lib/utils/csv";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdminApi(request, "editor");
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();
    const status = request.nextUrl.searchParams.get("status");
    const filter: Record<string, unknown> = {};
    if (status && status !== "all") filter.status = status;

    const enquiries = await Enquiry.find(filter)
      .sort({ createdAt: -1 })
      .limit(5000)
      .lean();

    const csv = toCsv(
      [
        "ID",
        "Date",
        "Name",
        "Email",
        "Phone",
        "Subject",
        "Message",
        "Source",
        "Status",
        "Internal Notes",
      ],
      enquiries.map((e) => [
        String(e._id),
        new Date(e.createdAt).toISOString(),
        e.name,
        e.email,
        e.phone,
        e.subject,
        e.message,
        e.source,
        e.status,
        e.internalNotes,
      ])
    );

    await logActivity({
      session: auth.session,
      action: "export",
      entityType: "enquiry",
      summary: `Exported ${enquiries.length} enquiries to CSV`,
    });

    const filename = `enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
