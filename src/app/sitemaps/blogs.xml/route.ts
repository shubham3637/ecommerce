import { connectDB } from "@/lib/mongodb";
import Blog from "@/models/Blog";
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
  if (!settings.features?.showBlogs) {
    return xmlResponse(buildUrlSetXml([]));
  }
  const entries: SitemapUrlEntry[] = [];

  try {
    await connectDB();
    const blogs = await Blog.find({ status: "published" })
      .sort({ publishedAt: -1, updatedAt: -1 })
      .select("title slug excerpt featuredImage featuredImageAlt updatedAt seo")
      .lean();

    for (const post of blogs) {
      if (post.seo?.robotsIndex === false) continue;
      entries.push({
        loc: `${siteUrl}/blog/${post.slug}`,
        lastmod: post.updatedAt,
        changefreq: "monthly",
        priority: 0.7,
        images: post.featuredImage
          ? [
              {
                loc: post.featuredImage,
                title: post.title,
                caption: post.featuredImageAlt || post.excerpt || post.title,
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
