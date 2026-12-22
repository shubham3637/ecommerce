import Link from "next/link";
import type { Metadata } from "next";
import { SectionRenderer } from "@/components/website/SectionRenderer";
import { EmptyState } from "@/components/common/EmptyState";
import { JsonLd } from "@/components/common/JsonLd";
import { getWebsiteSettings } from "@/services/settings";
import { getPublishedPageBySlug } from "@/services/public-data";
import { buildPageMetadata, getSiteUrl } from "@/lib/utils/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [{ settings }, page] = await Promise.all([
    getWebsiteSettings(),
    getPublishedPageBySlug("about"),
  ]);
  return buildPageMetadata(page?.seo, settings, {
    title: page?.title || "About Us",
    description: page?.summary || settings.tagline,
    path: "/about",
  });
}

export default async function AboutPage() {
  const [{ settings }, page] = await Promise.all([
    getWebsiteSettings(),
    getPublishedPageBySlug("about"),
  ]);

  if (!page) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-8">
        <EmptyState
          title="About page coming soon"
          description="Our story and team details will be published here shortly."
          action={
            <Link
              href="/contact"
              className="inline-flex h-10 items-center rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-semibold text-white"
            >
              Get in Touch
            </Link>
          }
        />
      </div>
    );
  }

  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: page.title,
    description: page.summary || settings.tagline,
    url: `${getSiteUrl()}/about`,
    inLanguage: "en-IN",
  };

  return (
    <>
      <JsonLd data={aboutSchema} />
      <SectionRenderer sections={page.sections} settings={settings} />
    </>
  );
}
