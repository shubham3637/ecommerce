import { connectDB } from "@/lib/mongodb";
import Page from "@/models/Page";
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
  const showServices = settings.features?.showServices ?? false;
  const showBlogs = settings.features?.showBlogs ?? false;

  const entries: SitemapUrlEntry[] = [
    { loc: `${siteUrl}/`, changefreq: "daily", priority: 1.0 },
    { loc: `${siteUrl}/products`, changefreq: "daily", priority: 0.9 },
    ...(showServices
      ? [{ loc: `${siteUrl}/services`, changefreq: "weekly" as const, priority: 0.8 }]
      : []),
    ...(showBlogs
      ? [{ loc: `${siteUrl}/blog`, changefreq: "daily" as const, priority: 0.8 }]
      : []),
    { loc: `${siteUrl}/about`, changefreq: "monthly", priority: 0.7 },
    { loc: `${siteUrl}/contact`, changefreq: "monthly", priority: 0.7 },
  ];

  try {
    await connectDB();
    const pages = await Page.find({ status: "published" })
      .select("slug updatedAt seo")
      .lean();

    const reserved = new Set(["home", "about", "contact", "products", "services", "blog"]);

    for (const p of pages) {
      // Respect per-page noindex directive
      if (p.seo?.robotsIndex === false) continue;

      if (p.slug === "home") {
        entries[0].lastmod = p.updatedAt;
      } else if (p.slug === "about") {
        const idx = entries.findIndex((e) => e.loc === `${siteUrl}/about`);
        if (idx >= 0) entries[idx].lastmod = p.updatedAt;
      } else if (p.slug === "contact") {
        const idx = entries.findIndex((e) => e.loc === `${siteUrl}/contact`);
        if (idx >= 0) entries[idx].lastmod = p.updatedAt;
      } else if (!reserved.has(p.slug)) {
        entries.push({
          loc: `${siteUrl}/${p.slug}`,
          lastmod: p.updatedAt,
          changefreq: "weekly",
          priority: 0.7,
          images: p.seo?.ogImage
            ? [{ loc: p.seo.ogImage, title: p.seo.title || p.slug }]
            : undefined,
        });
      }
    }
  } catch {
    // Fallback to core static entries
  }

  return xmlResponse(buildUrlSetXml(entries));
}
