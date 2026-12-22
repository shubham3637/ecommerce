import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SectionRenderer } from "@/components/website/SectionRenderer";
import { JsonLd } from "@/components/common/JsonLd";
import { getWebsiteSettings } from "@/services/settings";
import { getPublishedPageBySlug } from "@/services/public-data";
import { buildPageMetadata, getSiteUrl } from "@/lib/utils/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [{ settings }, page] = await Promise.all([
    getWebsiteSettings(),
    getPublishedPageBySlug(slug),
  ]);
  if (!page) return { title: "Page Not Found" };
  return buildPageMetadata(page.seo, settings, {
    title: page.title,
    description: page.summary,
    path: `/${page.slug}`,
  });
}

export default async function DynamicCmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ settings }, page] = await Promise.all([
    getWebsiteSettings(),
    getPublishedPageBySlug(slug),
  ]);

  if (!page) notFound();

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.title,
    description: page.summary || settings.tagline,
    url: `${getSiteUrl()}/${page.slug}`,
    inLanguage: "en-IN",
  };

  return (
    <>
      <JsonLd data={webPageSchema} />
      <SectionRenderer sections={page.sections} settings={settings} />
    </>
  );
}
