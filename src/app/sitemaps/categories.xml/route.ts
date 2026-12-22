import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import { getWebsiteSettings } from "@/services/settings";
import {
  buildUrlSetXml,
  getSiteUrl,
  xmlResponse,
  type SitemapUrlEntry,
} from "@/lib/utils/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = getSiteUrl();
  const { settings } = await getWebsiteSettings();
  const showBlogs = settings.features?.showBlogs ?? false;
  const entries: SitemapUrlEntry[] = [];

  try {
    await connectDB();
    const categories = await Category.find({ isActive: true })
      .sort({ type: 1, displayOrder: 1 })
      .select("name slug type description image updatedAt")
      .lean();

    for (const cat of categories) {
      if (cat.type === "service") continue;
      if (cat.type === "blog" && !showBlogs) continue;
      const base = cat.type === "blog" ? "/blog" : "/products";
      const loc = `${siteUrl}${base}?category=${encodeURIComponent(cat.slug)}`;

      entries.push({
        loc,
        lastmod: cat.updatedAt,
        changefreq: "weekly",
        priority: 0.7,
        images: cat.image
          ? [
              {
                loc: cat.image,
                title: cat.name,
                caption: cat.description || cat.name,
              },
            ]
          : undefined,
      });
    }
  } catch {
    // Return valid empty urlset
  }

  return xmlResponse(buildUrlSetXml(entries));
}
