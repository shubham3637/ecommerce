import { connectDB } from "@/lib/mongodb";
import Service from "@/models/Service";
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
  if (!settings.features?.showServices) {
    return xmlResponse(buildUrlSetXml([]));
  }
  const entries: SitemapUrlEntry[] = [];

  try {
    await connectDB();
    const services = await Service.find({ isActive: true })
      .sort({ displayOrder: 1, updatedAt: -1 })
      .select("title slug shortDescription image updatedAt seo")
      .lean();

    for (const svc of services) {
      if (svc.seo?.robotsIndex === false) continue;
      entries.push({
        loc: `${siteUrl}/services/${svc.slug}`,
        lastmod: svc.updatedAt,
        changefreq: "monthly",
        priority: 0.75,
        images: svc.image
          ? [
              {
                loc: svc.image,
                title: svc.title,
                caption: svc.shortDescription || svc.title,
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
