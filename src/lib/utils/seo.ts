import type { Metadata } from "next";
import { DEFAULT_LOCALE } from "@/constants";
import type { SeoMeta, WebsiteSettingsDTO } from "@/types";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export function toAbsoluteUrl(urlOrPath: string): string {
  if (!urlOrPath) return getSiteUrl();
  if (urlOrPath.startsWith("http://") || urlOrPath.startsWith("https://")) {
    return urlOrPath;
  }
  return `${getSiteUrl()}${urlOrPath.startsWith("/") ? "" : "/"}${urlOrPath}`;
}

export function buildPageMetadata(
  seo: SeoMeta | undefined,
  settings: WebsiteSettingsDTO | null,
  fallback: {
    title: string;
    description?: string;
    path?: string;
    image?: string;
    ogType?: "website" | "article";
    publishedTime?: string;
    modifiedTime?: string;
    author?: string;
    forceNoIndex?: boolean;
  }
): Metadata {
  const siteUrl = getSiteUrl();
  const siteName = settings?.siteName || "Site Platform";
  const defaultTitle = settings?.seoDefaults?.title || siteName;
  const defaultDescription =
    settings?.seoDefaults?.description ||
    settings?.tagline ||
    "Modern dynamic commerce, services, and editorial publishing platform.";

  const title = seo?.title?.trim() || fallback.title || defaultTitle;
  const description =
    seo?.description?.trim() || fallback.description || defaultDescription;
  const keywords = seo?.keywords?.length
    ? seo.keywords
    : settings?.seoDefaults?.keywords || [];

  const ogTitle = seo?.ogTitle?.trim() || title;
  const ogDescription = seo?.ogDescription?.trim() || description;
  const ogImage =
    seo?.ogImage ||
    fallback.image ||
    settings?.seoDefaults?.ogImage ||
    settings?.logo ||
    undefined;

  const path = fallback.path
    ? fallback.path.startsWith("/")
      ? fallback.path
      : `/${fallback.path}`
    : "/";
  const canonical = seo?.canonicalUrl?.trim() || `${siteUrl}${path}`;
  const absoluteOgImage = ogImage ? toAbsoluteUrl(ogImage) : undefined;

  const globalIndex = settings?.seoDefaults?.robotsIndex !== false;
  const pageIndex = seo?.robotsIndex !== false;
  const index = fallback.forceNoIndex ? false : globalIndex && pageIndex;
  const follow =
    (settings?.seoDefaults?.robotsFollow !== false) &&
    (seo?.robotsFollow !== false);

  const ogLocale = DEFAULT_LOCALE.replace("-", "_");
  const twitterHandle = settings?.verification?.twitterHandle?.trim();

  return {
    title,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    alternates: {
      canonical,
    },
    robots: {
      index,
      follow,
      googleBot: {
        index,
        follow,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      siteName,
      locale: ogLocale,
      type: fallback.ogType || "website",
      ...(fallback.ogType === "article" && fallback.publishedTime
        ? { publishedTime: fallback.publishedTime }
        : {}),
      ...(fallback.ogType === "article" && fallback.modifiedTime
        ? { modifiedTime: fallback.modifiedTime }
        : {}),
      ...(fallback.ogType === "article" && fallback.author
        ? { authors: [fallback.author] }
        : {}),
      ...(absoluteOgImage
        ? { images: [{ url: absoluteOgImage, width: 1200, height: 630, alt: ogTitle }] }
        : {}),
    },
    twitter: {
      card: absoluteOgImage ? "summary_large_image" : "summary",
      title: ogTitle,
      description: ogDescription,
      ...(twitterHandle ? { site: twitterHandle, creator: twitterHandle } : {}),
      ...(absoluteOgImage ? { images: [absoluteOgImage] } : {}),
    },
  };
}

export function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export interface SitemapUrlEntry {
  loc: string;
  lastmod?: Date | string | null;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
  images?: { loc: string; title?: string; caption?: string }[];
}

export function buildSitemapIndexXml(
  sitemaps: { loc: string; lastmod?: Date | string | null }[]
): string {
  const entries = sitemaps
    .map((s) => {
      const mod = s.lastmod
        ? `<lastmod>${xmlEscape(new Date(s.lastmod).toISOString())}</lastmod>`
        : "";
      return `  <sitemap><loc>${xmlEscape(s.loc)}</loc>${mod}</sitemap>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</sitemapindex>`;
}

export function buildUrlSetXml(urls: SitemapUrlEntry[]): string {
  const body = urls
    .map((u) => {
      const parts = [`    <loc>${xmlEscape(u.loc)}</loc>`];
      if (u.lastmod) {
        const d = new Date(u.lastmod);
        if (!Number.isNaN(d.getTime())) {
          parts.push(`    <lastmod>${xmlEscape(d.toISOString())}</lastmod>`);
        }
      }
      if (u.changefreq) {
        parts.push(`    <changefreq>${u.changefreq}</changefreq>`);
      }
      if (typeof u.priority === "number") {
        parts.push(`    <priority>${u.priority.toFixed(1)}</priority>`);
      }
      if (u.images?.length) {
        for (const img of u.images) {
          if (!img.loc) continue;
          const imgParts = [
            `      <image:loc>${xmlEscape(toAbsoluteUrl(img.loc))}</image:loc>`,
          ];
          if (img.title) {
            imgParts.push(`      <image:title>${xmlEscape(img.title)}</image:title>`);
          }
          if (img.caption) {
            imgParts.push(
              `      <image:caption>${xmlEscape(img.caption)}</image:caption>`
            );
          }
          parts.push(`    <image:image>\n${imgParts.join("\n")}\n    </image:image>`);
        }
      }
      return `  <url>\n${parts.join("\n")}\n  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${body}
</urlset>`;
}

export function xmlResponse(xml: string): Response {
  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
