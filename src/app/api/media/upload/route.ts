import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Media from "@/models/Media";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { uploadImage } from "@/lib/storage";
import { logActivity } from "@/lib/activity";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) {
      return fail("Invalid request origin.", 403);
    }
    const auth = await requireAdminApi(request, "editor");
    if (auth.errorResponse) return auth.errorResponse;

    const formData = await request.formData();
    const file = formData.get("file");
    const alt = String(formData.get("alt") || "").trim().slice(0, 240);
    const folder =
      String(formData.get("folder") || "general")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, "") || "general";

    if (!(file instanceof File)) {
      return fail("Please select an image file to upload.", 400);
    }

    const uploaded = await uploadImage(file);

    await connectDB();
    const doc = await Media.create({
      filename: uploaded.filename,
      originalName: uploaded.originalName,
      url: uploaded.url,
      mimeType: uploaded.mimeType,
      size: uploaded.size,
      provider: uploaded.provider,
      publicId: uploaded.publicId || "",
      alt: alt || uploaded.originalName.replace(/\.[^.]+$/, ""),
      folder,
      uploadedBy: auth.session.id,
    });

    await logActivity({
      session: auth.session,
      action: "create",
      entityType: "media",
      entityId: String(doc._id),
      summary: `Uploaded image "${uploaded.originalName}"`,
    });

    return ok(doc, "Image uploaded successfully.", 201, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    if (err instanceof Error && (
      err.message.includes("Unsupported image type") ||
      err.message.includes("exceeds the maximum") ||
      err.message.includes("do not match") ||
      err.message.includes("empty")
    )) {
      return fail(err.message, 400);
    }
    return handleApiError(err);
  }
}
