import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Banner from "@/models/Banner";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import Media from "@/models/Media";
import Page from "@/models/Page";
import Product from "@/models/Product";
import Service from "@/models/Service";
import Testimonial from "@/models/Testimonial";
import WebsiteSettings from "@/models/WebsiteSettings";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { deleteStoredFile } from "@/lib/storage";
import { updateMediaSchema } from "@/lib/validations/media";
import { objectIdSchema } from "@/lib/validations/common";
import { logActivity } from "@/lib/activity";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifySameOrigin(request)) return fail("Invalid request origin.", 403);
    const auth = await requireAdminApi(request, "editor");
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    objectIdSchema.parse(id);

    const parsed = updateMediaSchema.parse(await request.json());
    await connectDB();

    const updated = await Media.findByIdAndUpdate(
      id,
      { $set: parsed },
      { new: true }
    ).lean();
    if (!updated) return fail("Media item not found.", 404);

    return ok(updated, "Media details updated.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifySameOrigin(request)) return fail("Invalid request origin.", 403);
    const auth = await requireAdminApi(request, "admin");
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    objectIdSchema.parse(id);

    await connectDB();
    const media = await Media.findById(id).lean();
    if (!media) return fail("Media item not found.", 404);

    const force = request.nextUrl.searchParams.get("force") === "true";
    if (!force) {
      const url = media.url;
      const [banners, products, categories, services, blogs, testimonials, settings, pages] =
        await Promise.all([
          Banner.countDocuments({
            $or: [{ desktopImage: url }, { mobileImage: url }],
          }),
          Product.countDocuments({ "images.url": url }),
          Category.countDocuments({ image: url }),
          Service.countDocuments({ image: url }),
          Blog.countDocuments({ featuredImage: url }),
          Testimonial.countDocuments({
            $or: [{ avatar: url }, { "images.url": url }],
          }),
          WebsiteSettings.countDocuments({
            $or: [{ logo: url }, { favicon: url }, { "seoDefaults.ogImage": url }],
          }),
          Page.find({
            $or: [
              { "seo.ogImage": url },
              { "sections.data.image": url },
              { "sections.data.images.url": url },
            ],
          }).countDocuments(),
        ]);

      const totalRefs =
        banners + products + categories + services + blogs + testimonials + settings + pages;
      if (totalRefs > 0) {
        return fail(
          `This image is currently referenced in ${totalRefs} place(s). Remove those references or force delete.`,
          409
        );
      }
    }

    await deleteStoredFile(media.filename, media.provider, media.publicId);
    await Media.findByIdAndDelete(id);

    await logActivity({
      session: auth.session,
      action: "delete",
      entityType: "media",
      entityId: id,
      summary: `Deleted media "${media.originalName}"`,
    });

    return ok(null, "Media deleted successfully.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
