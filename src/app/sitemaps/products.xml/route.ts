import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import {
  buildUrlSetXml,
  getSiteUrl,
  xmlResponse,
  type SitemapUrlEntry,
} from "@/lib/utils/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = getSiteUrl();
  const entries: SitemapUrlEntry[] = [];

  try {
    await connectDB();
    const products = await Product.find({ status: "published" })
      .sort({ updatedAt: -1 })
      .select("name slug shortDescription images featured updatedAt seo")
      .lean();

    for (const prod of products) {
      // Skip products marked noindex
      if (prod.seo?.robotsIndex === false) continue;

      entries.push({
        loc: `${siteUrl}/products/${prod.slug}`,
        lastmod: prod.updatedAt,
        changefreq: "weekly",
        priority: prod.featured ? 0.9 : 0.8,
        images: (prod.images || []).map((img) => ({
          loc: img.url,
          title: prod.name,
          caption: img.alt || prod.shortDescription || prod.name,
        })),
      });
    }
  } catch {
    // Return empty valid urlset if DB temporarily unavailable
  }

  return xmlResponse(buildUrlSetXml(entries));
}
