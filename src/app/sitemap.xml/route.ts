import { connectDB } from "@/lib/mongodb";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import Page from "@/models/Page";
import Product from "@/models/Product";
import Service from "@/models/Service";
import { getWebsiteSettings } from "@/services/settings";
import { buildSitemapIndexXml, getSiteUrl, xmlResponse } from "@/lib/utils/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = getSiteUrl();
  const { settings } = await getWebsiteSettings();
  const showServices = settings.features?.showServices ?? false;
  const showBlogs = settings.features?.showBlogs ?? false;

  let pageMod: Date | null = null;
  let productMod: Date | null = null;
  let serviceMod: Date | null = null;
  let blogMod: Date | null = null;
  let catMod: Date | null = null;

  try {
    await connectDB();
    const [p, pr, s, b, c] = await Promise.all([
      Page.findOne({ status: "published" }).sort({ updatedAt: -1 }).select("updatedAt").lean(),
      Product.findOne({ status: "published" }).sort({ updatedAt: -1 }).select("updatedAt").lean(),
      showServices
        ? Service.findOne({ isActive: true }).sort({ updatedAt: -1 }).select("updatedAt").lean()
        : Promise.resolve(null),
      showBlogs
        ? Blog.findOne({ status: "published" }).sort({ updatedAt: -1 }).select("updatedAt").lean()
        : Promise.resolve(null),
      Category.findOne({ isActive: true }).sort({ updatedAt: -1 }).select("updatedAt").lean(),
    ]);
    pageMod = p?.updatedAt ?? null;
    productMod = pr?.updatedAt ?? null;
    serviceMod = s?.updatedAt ?? null;
    blogMod = b?.updatedAt ?? null;
    catMod = c?.updatedAt ?? null;
  } catch {
    // Emit index with static URLs even if DB temporarily unreachable
  }

  const sitemaps = [
    { loc: `${siteUrl}/sitemaps/pages.xml`, lastmod: pageMod },
    { loc: `${siteUrl}/sitemaps/products.xml`, lastmod: productMod },
    ...(showServices
      ? [{ loc: `${siteUrl}/sitemaps/services.xml`, lastmod: serviceMod }]
      : []),
    ...(showBlogs
      ? [{ loc: `${siteUrl}/sitemaps/blogs.xml`, lastmod: blogMod }]
      : []),
    { loc: `${siteUrl}/sitemaps/categories.xml`, lastmod: catMod },
  ];

  return xmlResponse(buildSitemapIndexXml(sitemaps));
}
