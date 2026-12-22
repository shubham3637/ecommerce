import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Blog from "@/models/Blog";
import Page from "@/models/Page";
import Product from "@/models/Product";
import Service from "@/models/Service";
import WebsiteSettings from "@/models/WebsiteSettings";
import { requireAdminApi } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { settingsSchema } from "@/lib/validations/settings";
import { logActivity } from "@/lib/activity";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";
import { escapeRegex } from "@/lib/utils/format";

function replaceBrandName(text: string | undefined, oldName: string, newName: string): string | undefined {
  if (!text || !oldName || oldName === newName) return text;
  const rx = new RegExp(escapeRegex(oldName), "gi");
  return rx.test(text) ? text.replace(rx, newName) : text;
}

export async function GET() {
  try {
    await connectDB();
    const settings = await WebsiteSettings.findOne({ key: "default" }).lean();
    if (!settings) {
      return ok(null, "Settings have not been initialized yet.");
    }
    return ok(settings);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) {
      return fail("Invalid request origin.", 403);
    }
    const auth = await requireAdminApi(request, "admin");
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json();
    const parsed = settingsSchema.parse(body);

    await connectDB();
    const previous = await WebsiteSettings.findOne({ key: "default" })
      .select("siteName")
      .lean();
    const oldName = previous?.siteName?.trim() || "";
    const newName = parsed.siteName.trim();

    // Auto-sync brand name inside copyright & default SEO fields when siteName changes
    const nextData = { ...parsed, key: "default" };
    if (oldName && oldName !== newName) {
      nextData.copyrightText =
        replaceBrandName(parsed.copyrightText, oldName, newName) || "";
      nextData.footerDescription =
        replaceBrandName(parsed.footerDescription, oldName, newName) || "";
      if (parsed.seoDefaults) {
        nextData.seoDefaults = {
          ...parsed.seoDefaults,
          title: replaceBrandName(parsed.seoDefaults.title, oldName, newName) || "",
          description:
            replaceBrandName(parsed.seoDefaults.description, oldName, newName) || "",
          ogTitle: replaceBrandName(parsed.seoDefaults.ogTitle, oldName, newName) || "",
          ogDescription:
            replaceBrandName(parsed.seoDefaults.ogDescription, oldName, newName) || "",
        };
      }
    }

    const updated = await WebsiteSettings.findOneAndUpdate(
      { key: "default" },
      { $set: nextData },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    // Propagate renamed brand into existing SEO titles across Pages, Products, Services & Blogs
    if (oldName && oldName !== newName) {
      const rx = new RegExp(escapeRegex(oldName), "i");
      const syncCollectionSeo = async (
        model: typeof Page | typeof Product | typeof Service | typeof Blog
      ) => {
        const docs = await (model as typeof Page)
          .find({
            $or: [
              { "seo.title": rx },
              { "seo.ogTitle": rx },
              { "seo.description": rx },
              { "seo.ogDescription": rx },
            ],
          })
          .select("seo")
          .lean();

        await Promise.all(
          docs.map((d) =>
            (model as typeof Page).updateOne(
              { _id: d._id },
              {
                $set: {
                  "seo.title": replaceBrandName(d.seo?.title, oldName, newName) || "",
                  "seo.ogTitle": replaceBrandName(d.seo?.ogTitle, oldName, newName) || "",
                  "seo.description":
                    replaceBrandName(d.seo?.description, oldName, newName) || "",
                  "seo.ogDescription":
                    replaceBrandName(d.seo?.ogDescription, oldName, newName) || "",
                },
              }
            )
          )
        );
      };

      await Promise.all([
        syncCollectionSeo(Page),
        syncCollectionSeo(Product),
        syncCollectionSeo(Service),
        syncCollectionSeo(Blog),
      ]);
    }

    await logActivity({
      session: auth.session,
      action: "update",
      entityType: "settings",
      entityId: String(updated?._id || "default"),
      summary:
        oldName && oldName !== newName
          ? `Renamed website from "${oldName}" to "${newName}" and synced SEO titles`
          : "Updated website settings",
    });

    revalidatePath("/", "layout");
    return ok(updated, "Website settings saved successfully.", 200, undefined, {
      "Cache-Control": "no-store",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
