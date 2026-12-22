import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Settings2 } from "lucide-react";
import { HeroCarousel } from "@/components/website/HeroCarousel";
import { SectionRenderer } from "@/components/website/SectionRenderer";
import { EmptyState } from "@/components/common/EmptyState";
import { JsonLd } from "@/components/common/JsonLd";
import { getWebsiteSettings } from "@/services/settings";
import {
  getActiveBanners,
  getPublishedPageBySlug,
} from "@/services/public-data";
import { buildPageMetadata, getSiteUrl, toAbsoluteUrl } from "@/lib/utils/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [{ settings }, homePage] = await Promise.all([
    getWebsiteSettings(),
    getPublishedPageBySlug("home"),
  ]);
  return buildPageMetadata(homePage?.seo, settings, {
    title: homePage?.seo?.title || settings.seoDefaults?.title || settings.siteName,
    description: homePage?.summary || settings.tagline,
    path: "/",
  });
}

export default async function HomePage() {
  const [{ settings, dbConnected }, banners, homePage] = await Promise.all([
    getWebsiteSettings(),
    getActiveBanners(),
    getPublishedPageBySlug("home"),
  ]);

  const hasSections = Boolean(
    homePage?.sections && homePage.sections.some((s) => s.enabled !== false)
  );
  const hasContent = banners.length > 0 || hasSections;

  if (!hasContent) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-8">
        <EmptyState
          icon={<Settings2 className="h-6 w-6" />}
          title={
            dbConnected
              ? "Welcome — new collections arriving soon"
              : "Temporarily unavailable"
          }
          description={
            dbConnected
              ? "We are curating our latest products and stories. Please check back shortly or get in touch with our team."
              : "We are experiencing a brief connectivity issue. Please try again in a moment."
          }
          action={
            <Link
              href="/contact"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Contact Us <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
      </div>
    );
  }

  const siteUrl = getSiteUrl();
  const sameAs = Object.values(settings.socialLinks || {}).filter(Boolean);

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.siteName,
    url: siteUrl,
    ...(settings.logo ? { logo: toAbsoluteUrl(settings.logo) } : {}),
    ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
    ...(settings.contactPhone ? { telephone: settings.contactPhone } : {}),
    ...(settings.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: settings.address,
            addressCountry: "IN",
          },
        }
      : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.siteName,
    url: siteUrl,
    inLanguage: "en-IN",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/products?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={websiteSchema} />
      {banners.length > 0 && (
        <HeroCarousel
          banners={banners}
          showServices={settings.features?.showServices ?? false}
          showBlogs={settings.features?.showBlogs ?? false}
        />
      )}
      {homePage && (
        <SectionRenderer sections={homePage.sections} settings={settings} />
      )}
    </>
  );
}
