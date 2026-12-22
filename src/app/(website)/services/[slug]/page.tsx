import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { SafeImage } from "@/components/website/SafeImage";
import { SafeHtml } from "@/components/common/SafeHtml";
import { JsonLd } from "@/components/common/JsonLd";
import { Breadcrumbs } from "@/components/website/Breadcrumbs";
import { EnquiryForm } from "@/components/website/EnquiryForm";
import { getWebsiteSettings } from "@/services/settings";
import { getActiveServiceBySlug } from "@/services/public-data";
import { buildPageMetadata, getSiteUrl, toAbsoluteUrl } from "@/lib/utils/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [{ settings }, service] = await Promise.all([
    getWebsiteSettings(),
    getActiveServiceBySlug(slug),
  ]);
  if (!service) return { title: "Service Not Found" };
  return buildPageMetadata(service.seo, settings, {
    title: service.title,
    description: service.shortDescription,
    path: `/services/${service.slug}`,
    image: service.image,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ settings }, service] = await Promise.all([
    getWebsiteSettings(),
    getActiveServiceBySlug(slug),
  ]);
  if (!settings.features?.showServices || !service) notFound();

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.shortDescription,
    url: `${getSiteUrl()}/services/${service.slug}`,
    ...(service.image ? { image: toAbsoluteUrl(service.image) } : {}),
    provider: { "@type": "Organization", name: settings.siteName, url: getSiteUrl() },
    areaServed: { "@type": "Country", name: "India" },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <JsonLd data={serviceSchema} />
      <Breadcrumbs
        items={[
          { label: "Services", href: "/services" },
          { label: service.title },
        ]}
      />
      <Link
        href="/services"
        className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to services
      </Link>

      <div className="space-y-6">
        {service.priceLabel && (
          <span className="inline-flex rounded-full bg-[var(--brand-primary)]/10 px-3.5 py-1 text-xs font-semibold text-[var(--brand-primary)]">
            {service.priceLabel}
          </span>
        )}
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-neutral-950 sm:text-5xl">
          {service.title}
        </h1>
        {service.shortDescription && (
          <p className="text-lg leading-relaxed text-neutral-600">
            {service.shortDescription}
          </p>
        )}
        {service.image && (
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-neutral-100">
            <SafeImage
              src={service.image}
              alt={service.title}
              fill
              priority
              className="object-cover"
            />
          </div>
        )}
        {service.features?.length > 0 && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
            <h2 className="mb-4 text-base font-semibold text-neutral-900">
              What&apos;s Included
            </h2>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {service.features.map((f, i) => (
                <li key={i} className="flex items-center gap-2.5 text-sm text-neutral-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        )}
        {service.description && (
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-8">
            <SafeHtml html={service.description} />
          </div>
        )}
      </div>

      <div className="mt-14 rounded-3xl border border-[var(--border-subtle)] bg-white p-8 sm:p-10">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-950">
          Request this service
        </h2>
        <p className="mb-6 mt-1 text-sm text-neutral-600">
          Share your timeline and goals and our team will follow up.
        </p>
        <EnquiryForm
          source="service"
          referenceId={service._id}
          defaultSubject={`Service enquiry: ${service.title}`}
        />
      </div>
    </div>
  );
}
