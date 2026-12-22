import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, Briefcase, CheckCircle2 } from "lucide-react";
import { SafeImage } from "@/components/website/SafeImage";
import { EmptyState } from "@/components/common/EmptyState";
import { Breadcrumbs } from "@/components/website/Breadcrumbs";
import { FadeIn } from "@/components/common/MotionPrimitives";
import { getWebsiteSettings } from "@/services/settings";
import { getActiveServices } from "@/services/public-data";
import { buildPageMetadata } from "@/lib/utils/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getWebsiteSettings();
  return buildPageMetadata(undefined, settings, {
    title: "Services",
    description: `Explore the services offered by ${settings.siteName}.`,
    path: "/services",
  });
}

export default async function ServicesPage() {
  const { settings } = await getWebsiteSettings();
  if (!settings.features?.showServices) notFound();
  const services = await getActiveServices();

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Services", href: "/services" }]} />
      <div className="mb-12 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
          Capabilities
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-neutral-950">
          Services
        </h1>
        <p className="mt-3 text-base text-neutral-600">
          Thoughtful execution tailored to your business goals.
        </p>
      </div>

      {services.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-6 w-6" />}
          title="No services published yet"
          description="Service offerings will appear here shortly."
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {services.map((svc, i) => (
            <FadeIn key={svc._id} delay={i * 0.05}>
              <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-white transition hover:shadow-lg">
                {svc.image && (
                  <div className="relative aspect-[16/9] w-full bg-neutral-100">
                    <SafeImage
                      src={svc.image}
                      alt={svc.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-8">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-950">
                      {svc.title}
                    </h2>
                    {svc.priceLabel && (
                      <span className="shrink-0 rounded-full bg-[var(--brand-primary)]/10 px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                        {svc.priceLabel}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                    {svc.shortDescription}
                  </p>
                  {svc.features?.length > 0 && (
                    <ul className="mt-5 space-y-2 flex-1">
                      {svc.features.slice(0, 4).map((f, idx) => (
                        <li
                          key={idx}
                          className="flex items-center gap-2 text-sm text-neutral-700"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link
                    href={`/services/${svc.slug}`}
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
                  >
                    Learn more <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      )}
    </div>
  );
}
