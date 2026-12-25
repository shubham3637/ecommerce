import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Globe,
  Headphones,
  HeartHandshake,
  Layers,
  Lock,
  MapPin,
  Palette,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Truck,
  Zap,
} from "lucide-react";
import { SafeImage } from "@/components/website/SafeImage";
import { FaqAccordion } from "@/components/website/FaqAccordion";
import { EnquiryForm } from "@/components/website/EnquiryForm";
import { WhatsAppButton } from "@/components/website/WhatsAppButton";
import { TestimonialGallery } from "@/components/website/TestimonialGallery";
import { PricingSection } from "@/components/website/PricingSection";
import { JsonLd } from "@/components/common/JsonLd";
import { FadeIn } from "@/components/common/MotionPrimitives";
import { buildGeneralWhatsAppUrl } from "@/lib/utils/whatsapp";
import {
  getActiveServices,
  getActiveTestimonials,
  getPublishedProducts,
} from "@/services/public-data";
import {
  buildGoogleMapsUrl,
  buildTelHref,
  formatCurrency,
  getProductPriceRange,
} from "@/lib/utils/format";
import type { PageSection, WebsiteSettingsDTO } from "@/types";
import { cn } from "@/lib/utils/cn";

const ICON_LOOKUP = {
  Sparkles,
  ShieldCheck,
  Zap,
  Layers,
  Globe,
  Compass,
  Award,
  TrendingUp,
  Clock,
  HeartHandshake,
  CheckCircle2,
  Cpu,
  Palette,
  Truck,
  Headphones,
  Lock,
  Briefcase,
} as const;

function DynamicIcon({ name, className }: { name?: string; className?: string }) {
  const Icon =
    ICON_LOOKUP[name as keyof typeof ICON_LOOKUP] || Sparkles;
  return <Icon className={className} />;
}

export async function SectionRenderer({
  sections,
  settings,
}: {
  sections: PageSection[];
  settings: WebsiteSettingsDTO;
}) {
  const enabled = [...(sections || [])]
    .filter((s) => s.enabled !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  if (enabled.length === 0) return null;

  return (
    <div>
      {enabled.map(async (section) => {
        switch (section.type) {
          case "hero": {
            const d = section.data;
            const centered = d.alignment === "center";
            return (
              <section
                key={section.id}
                className="relative overflow-hidden py-20 sm:py-28"
              >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div
                    className={cn(
                      "grid grid-cols-1 items-center gap-12",
                      d.image && !centered && "lg:grid-cols-2"
                    )}
                  >
                    <FadeIn
                      className={cn(
                        centered && "mx-auto max-w-3xl text-center"
                      )}
                    >
                      {d.badge && (
                        <span className="inline-flex rounded-full border border-[var(--brand-primary)]/20 bg-[var(--brand-primary)]/8 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                          {d.badge}
                        </span>
                      )}
                      {section.heading && (
                        <h1 className="mt-5 font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.08] tracking-tight text-neutral-950 sm:text-5xl lg:text-6xl">
                          {section.heading}
                        </h1>
                      )}
                      {section.subheading && (
                        <p
                          className={cn(
                            "mt-5 text-lg leading-relaxed text-neutral-600",
                            centered ? "mx-auto max-w-2xl" : "max-w-xl"
                          )}
                        >
                          {section.subheading}
                        </p>
                      )}
                      <div
                        className={cn(
                          "mt-8 flex flex-wrap gap-3",
                          centered && "justify-center"
                        )}
                      >
                        {d.primaryCtaText && d.primaryCtaUrl && (
                          <Link
                            href={d.primaryCtaUrl}
                            className="inline-flex h-12 items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 text-sm font-semibold text-white transition hover:opacity-90"
                          >
                            {d.primaryCtaText}
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        )}
                        {d.secondaryCtaText && d.secondaryCtaUrl && (
                          <Link
                            href={d.secondaryCtaUrl}
                            className="inline-flex h-12 items-center rounded-xl border border-neutral-300 bg-white px-6 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-50"
                          >
                            {d.secondaryCtaText}
                          </Link>
                        )}
                      </div>
                    </FadeIn>
                    {d.image && (
                      <FadeIn delay={0.1}>
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-neutral-100 shadow-lg">
                          <SafeImage
                            src={d.image}
                            alt={d.imageAlt || section.heading || "Hero"}
                            fill
                            className="object-cover"
                          />
                        </div>
                      </FadeIn>
                    )}
                  </div>
                </div>
              </section>
            );
          }

          case "text_image": {
            const d = section.data;
            const imgLeft = d.imagePosition === "left";
            return (
              <section key={section.id} className="py-20 sm:py-24">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
                    <FadeIn
                      className={cn(
                        "space-y-5",
                        imgLeft && d.image && "lg:order-2"
                      )}
                    >
                      {section.subheading && (
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
                          {section.subheading}
                        </p>
                      )}
                      {section.heading && (
                        <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
                          {section.heading}
                        </h2>
                      )}
                      {d.body && (
                        <p className="whitespace-pre-line text-base leading-relaxed text-neutral-600">
                          {d.body}
                        </p>
                      )}
                      {d.highlights && d.highlights.length > 0 && (
                        <ul className="space-y-2.5 pt-2">
                          {d.highlights.map((h, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2.5 text-sm text-neutral-700"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {d.ctaText && d.ctaUrl && (
                        <div className="pt-2">
                          <Link
                            href={d.ctaUrl}
                            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-semibold text-white transition hover:opacity-90"
                          >
                            {d.ctaText}
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        </div>
                      )}
                    </FadeIn>

                    {d.image && (
                      <FadeIn
                        delay={0.1}
                        className={cn(imgLeft && "lg:order-1")}
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-neutral-100 shadow-md">
                          <SafeImage
                            src={d.image}
                            alt={d.imageAlt || section.heading || "Section"}
                            fill
                            className="object-cover"
                          />
                        </div>
                      </FadeIn>
                    )}
                  </div>
                </div>
              </section>
            );
          }

          case "gallery": {
            const d = section.data;
            const colClass =
              d.columns === 2
                ? "sm:grid-cols-2"
                : d.columns === 4
                  ? "sm:grid-cols-2 lg:grid-cols-4"
                  : "sm:grid-cols-2 lg:grid-cols-3";
            return (
              <section key={section.id} className="py-20 bg-white">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  {(section.heading || section.subheading) && (
                    <div className="mb-12 max-w-2xl">
                      {section.subheading && (
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
                          {section.subheading}
                        </p>
                      )}
                      {section.heading && (
                        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-950">
                          {section.heading}
                        </h2>
                      )}
                    </div>
                  )}
                  <div className={cn("grid grid-cols-1 gap-6", colClass)}>
                    {d.images.map((img, i) => (
                      <FadeIn key={i} delay={i * 0.04}>
                        <figure className="group overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-neutral-50">
                          <div className="relative aspect-[4/3] overflow-hidden">
                            <SafeImage
                              src={img.url}
                              alt={img.alt || img.caption || "Gallery image"}
                              fill
                              className="object-cover transition duration-500 group-hover:scale-105"
                            />
                          </div>
                          {img.caption && (
                            <figcaption className="px-4 py-3 text-xs text-neutral-600">
                              {img.caption}
                            </figcaption>
                          )}
                        </figure>
                      </FadeIn>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case "features": {
            return (
              <section
                key={section.id}
                className="py-20 sm:py-24 bg-[var(--surface-muted)]/60 border-y border-[var(--border-subtle)]"
              >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  {(section.heading || section.subheading) && (
                    <div className="mb-12 max-w-2xl">
                      {section.subheading && (
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
                          {section.subheading}
                        </p>
                      )}
                      {section.heading && (
                        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
                          {section.heading}
                        </h2>
                      )}
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {section.data.items.map((item, i) => (
                      <FadeIn key={i} delay={i * 0.05}>
                        <div className="h-full rounded-2xl border border-[var(--border-subtle)] bg-white p-7 transition hover:-translate-y-0.5 hover:shadow-md">
                          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
                            <DynamicIcon name={item.icon} className="h-5 w-5" />
                          </div>
                          <h3 className="text-lg font-semibold text-neutral-900">
                            {item.title}
                          </h3>
                          {item.description && (
                            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </FadeIn>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case "services": {
            if (!settings.features?.showServices) return null;
            const services = await getActiveServices(section.data.limit ?? 6);
            if (services.length === 0) return null;
            return (
              <section key={section.id} className="py-20 sm:py-24">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-2xl">
                      {section.subheading && (
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
                          {section.subheading}
                        </p>
                      )}
                      {section.heading && (
                        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
                          {section.heading}
                        </h2>
                      )}
                    </div>
                    {section.data.showCta !== false && (
                      <Link
                        href={section.data.ctaUrl || "/services"}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
                      >
                        {section.data.ctaText || "View all services"}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {services.map((svc, i) => (
                      <FadeIn key={svc._id} delay={i * 0.05}>
                        <Link
                          href={`/services/${svc.slug}`}
                          className="group flex h-full flex-col rounded-2xl border border-[var(--border-subtle)] bg-white p-7 transition hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-lg"
                        >
                          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] transition group-hover:bg-[var(--brand-primary)] group-hover:text-white">
                            <DynamicIcon name={svc.icon} className="h-5 w-5" />
                          </div>
                          <h3 className="text-xl font-semibold text-neutral-900">
                            {svc.title}
                          </h3>
                          <p className="mt-2.5 flex-1 text-sm leading-relaxed text-neutral-600">
                            {svc.shortDescription}
                          </p>
                          <div className="mt-6 flex items-center justify-between pt-4 border-t border-neutral-100 text-sm">
                            <span className="font-medium text-neutral-500">
                              {svc.priceLabel || "Custom quote"}
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-[var(--brand-primary)]">
                              Details <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </Link>
                      </FadeIn>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case "products": {
            const { items: products } = await getPublishedProducts({
              limit: section.data.limit ?? 8,
              featuredOnly: section.data.featuredOnly,
              categorySlug: section.data.categorySlug || undefined,
            });
            if (products.length === 0) return null;
            return (
              <section key={section.id} className="py-20 sm:py-24 bg-white">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-2xl">
                      {section.subheading && (
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
                          {section.subheading}
                        </p>
                      )}
                      {section.heading && (
                        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
                          {section.heading}
                        </h2>
                      )}
                    </div>
                    {section.data.showCta !== false && (
                      <Link
                        href={section.data.ctaUrl || "/products"}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
                      >
                        {section.data.ctaText || "Explore catalog"}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {products.map((prod, i) => (
                      <FadeIn key={prod._id} delay={i * 0.04}>
                        <Link
                          href={`/products/${prod.slug}`}
                          className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--site-bg)] transition hover:-translate-y-0.5 hover:shadow-lg"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                            {prod.images?.[0]?.url ? (
                              <SafeImage
                                src={prod.images[0].url}
                                alt={prod.images[0].alt || prod.name}
                                fill
                                className="object-cover transition duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">
                                No image
                              </div>
                            )}
                            {prod.category?.name && (
                              <span className="absolute left-3 top-3 rounded-full bg-white/92 px-2.5 py-0.5 text-[11px] font-medium text-neutral-800 backdrop-blur-sm">
                                {prod.category.name}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-1 flex-col p-5">
                            <h3 className="text-base font-semibold text-neutral-900 group-hover:text-[var(--brand-primary)] transition">
                              {prod.name}
                            </h3>
                            <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-neutral-600">
                              {prod.shortDescription}
                            </p>
                            <div className="mt-4 flex flex-wrap items-baseline gap-2">
                              {(() => {
                                const pi = getProductPriceRange(prod);
                                return (
                                  <>
                                    <span className="text-lg font-bold text-neutral-950">
                                      {pi.display}
                                    </span>
                                    {!pi.hasRange && pi.compareAt ? (
                                      <span className="text-xs text-neutral-400 line-through">
                                        {formatCurrency(pi.compareAt, prod.currency)}
                                      </span>
                                    ) : null}
                                  </>
                                );
                              })()}
                            </div>
                            {prod.variants && prod.variants.length > 0 && (
                              <p className="mt-1 text-[11px] font-medium text-[var(--brand-primary)]">
                                {prod.variants.length} size options
                              </p>
                            )}
                          </div>
                        </Link>
                      </FadeIn>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case "pricing": {
            return (
              <PricingSection
                key={section.id}
                heading={section.heading}
                subheading={section.subheading}
                materialLabel={section.data.materialLabel}
                noteTitle={section.data.noteTitle}
                noteDescription={section.data.noteDescription}
                whatsappButtonLabel={section.data.whatsappButtonLabel}
                showEstimator={section.data.showEstimator !== false}
                currency={section.data.currency || "INR"}
                tiers={section.data.tiers || []}
                siteName={settings.siteName}
                whatsappEnabled={Boolean(settings.whatsapp?.enabled)}
                whatsappPhone={
                  settings.whatsapp?.phoneNumber || settings.contactPhone || ""
                }
              />
            );
          }

          case "what_we_do": {
            const d = section.data;
            const waUrl =
              d.showWhatsAppButton !== false
                ? buildGeneralWhatsAppUrl(settings.whatsapp, settings.siteName)
                : null;
            return (
              <section
                key={section.id}
                className="relative overflow-hidden bg-white py-20 sm:py-24"
              >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  {/* Header + Easy-Language Intro */}
                  <FadeIn className="mx-auto max-w-3xl text-center">
                    {section.subheading && (
                      <p className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-primary)]/20 bg-[var(--brand-primary)]/[0.06] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand-primary)]">
                        <Sparkles className="h-3.5 w-3.5" />
                        {section.subheading}
                      </p>
                    )}
                    {section.heading && (
                      <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl lg:text-[2.6rem]">
                        {section.heading}
                      </h2>
                    )}
                    {d.introParagraphs && d.introParagraphs.length > 0 && (
                      <div className="mt-5 space-y-3.5 text-base leading-relaxed text-neutral-600 sm:text-[1.06rem]">
                        {d.introParagraphs.map((para, i) => (
                          <p key={i}>{para}</p>
                        ))}
                      </div>
                    )}
                  </FadeIn>

                  {/* Detailed Work Category Cards */}
                  {d.categories && d.categories.length > 0 && (
                    <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
                      {d.categories.map((cat, idx) => (
                        <FadeIn key={`${cat.title}-${idx}`} delay={idx * 0.06}>
                          <div className="group flex h-full flex-col rounded-3xl border border-[var(--border-subtle)] bg-[var(--site-bg)] p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--brand-primary)]/35 hover:bg-white hover:shadow-lg sm:p-8">
                            <div className="flex items-start gap-4">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] transition group-hover:bg-[var(--brand-primary)] group-hover:text-white">
                                <DynamicIcon name={cat.icon} className="h-6 w-6" />
                              </div>
                              <div className="min-w-0">
                                {cat.subtitle && (
                                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
                                    {cat.subtitle}
                                  </p>
                                )}
                                <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-xl font-bold text-neutral-950 sm:text-[1.35rem]">
                                  {cat.title}
                                </h3>
                              </div>
                            </div>

                            {cat.description && (
                              <p className="mt-4 text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
                                {cat.description}
                              </p>
                            )}

                            {cat.bullets && cat.bullets.length > 0 && (
                              <ul className="mt-5 flex-1 space-y-2.5 border-t border-neutral-200/70 pt-5">
                                {cat.bullets.map((b, bIdx) => (
                                  <li
                                    key={bIdx}
                                    className="flex items-start gap-2.5 text-sm text-neutral-700"
                                  >
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                                    <span>{b}</span>
                                  </li>
                                ))}
                              </ul>
                            )}

                            {cat.ctaText && cat.ctaUrl && (
                              <div className="mt-6 pt-2">
                                <Link
                                  href={cat.ctaUrl}
                                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] transition hover:gap-2.5"
                                >
                                  {cat.ctaText}
                                  <ArrowRight className="h-4 w-4" />
                                </Link>
                              </div>
                            )}
                          </div>
                        </FadeIn>
                      ))}
                    </div>
                  )}

                  {/* Simple Step-by-Step Process */}
                  {d.steps && d.steps.length > 0 && (
                    <FadeIn className="mt-14">
                      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/70 p-6 sm:p-10">
                        <div className="mx-auto max-w-2xl text-center">
                          {d.processTitle && (
                            <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
                              {d.processTitle}
                            </h3>
                          )}
                          {d.processSubtitle && (
                            <p className="mt-2 text-sm text-neutral-600 sm:text-base">
                              {d.processSubtitle}
                            </p>
                          )}
                        </div>

                        <div
                          className={cn(
                            "mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2",
                            d.steps.length >= 4
                              ? "lg:grid-cols-4"
                              : d.steps.length === 3
                                ? "lg:grid-cols-3"
                                : "lg:grid-cols-2"
                          )}
                        >
                          {d.steps.map((step, sIdx) => (
                            <div
                              key={`${step.title}-${sIdx}`}
                              className="relative flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-sm font-bold text-white">
                                  {sIdx + 1}
                                </span>
                                {sIdx < d.steps!.length - 1 && (
                                  <ArrowRight className="hidden h-4 w-4 text-neutral-300 lg:block" />
                                )}
                              </div>
                              <h4 className="mt-4 text-base font-bold text-neutral-950">
                                {step.title}
                              </h4>
                              {step.description && (
                                <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                                  {step.description}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </FadeIn>
                  )}

                  {/* Who We Work For + Note + Actions */}
                  {(d.audiences?.length || d.noteHeading || d.noteBody || waUrl || (d.ctaText && d.ctaUrl)) && (
                    <FadeIn className="mt-10">
                      <div className="rounded-3xl border border-[var(--brand-primary)]/20 bg-gradient-to-br from-[var(--brand-primary)]/[0.04] via-white to-amber-50/40 p-6 sm:p-8">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                          <div className="space-y-4 lg:max-w-2xl">
                            {d.audiences && d.audiences.length > 0 && (
                              <div>
                                {d.audienceTitle && (
                                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand-primary)]">
                                    {d.audienceTitle}
                                  </p>
                                )}
                                <div className="flex flex-wrap gap-2">
                                  {d.audiences.map((aud, aIdx) => (
                                    <span
                                      key={aIdx}
                                      className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-800 shadow-2xs"
                                    >
                                      {aud}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {(d.noteHeading || d.noteBody) && (
                              <div className="pt-1">
                                {d.noteHeading && (
                                  <h4 className="text-base font-bold text-neutral-950">
                                    {d.noteHeading}
                                  </h4>
                                )}
                                {d.noteBody && (
                                  <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                                    {d.noteBody}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 shrink-0">
                            {waUrl && (
                              <WhatsAppButton
                                href={waUrl}
                                label={d.whatsappButtonLabel || "Ask Us on WhatsApp"}
                                size="lg"
                              />
                            )}
                            {d.ctaText && d.ctaUrl && (
                              <Link
                                href={d.ctaUrl}
                                className="inline-flex h-12 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-5 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-50"
                              >
                                {d.ctaText}
                                <ArrowRight className="h-4 w-4" />
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    </FadeIn>
                  )}
                </div>
              </section>
            );
          }

          case "process": {
            const d = section.data;
            const waUrl =
              d.showWhatsAppButton !== false
                ? buildGeneralWhatsAppUrl(settings.whatsapp, settings.siteName)
                : null;
            return (
              <section
                key={section.id}
                className="relative overflow-hidden border-y border-[var(--border-subtle)] bg-[var(--surface-muted)]/60 py-20 sm:py-24"
              >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  {(section.heading || section.subheading) && (
                    <FadeIn className="mx-auto max-w-2xl text-center">
                      {section.heading && (
                        <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
                          {section.heading}
                        </h2>
                      )}
                      {section.subheading && (
                        <p className="mt-3 text-base text-neutral-600 sm:text-lg">
                          {section.subheading}
                        </p>
                      )}
                    </FadeIn>
                  )}

                  {d.steps && d.steps.length > 0 && (
                    <div
                      className={cn(
                        "mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2",
                        d.steps.length >= 4
                          ? "lg:grid-cols-4"
                          : d.steps.length === 3
                            ? "lg:grid-cols-3"
                            : "lg:grid-cols-2"
                      )}
                    >
                      {d.steps.map((step, sIdx) => (
                        <FadeIn key={`${step.title}-${sIdx}`} delay={sIdx * 0.06}>
                          <div className="relative flex h-full flex-col rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
                            <div className="flex items-center justify-between">
                              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-sm font-bold text-white">
                                {sIdx + 1}
                              </span>
                              {sIdx < d.steps.length - 1 && (
                                <ArrowRight className="hidden h-4 w-4 text-neutral-300 lg:block" />
                              )}
                            </div>
                            <h3 className="mt-4 text-base font-bold text-neutral-950 sm:text-lg">
                              {step.title}
                            </h3>
                            {step.description && (
                              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                                {step.description}
                              </p>
                            )}
                          </div>
                        </FadeIn>
                      ))}
                    </div>
                  )}

                  {(d.audiences?.length ||
                    d.noteHeading ||
                    d.noteBody ||
                    waUrl ||
                    (d.ctaText && d.ctaUrl)) && (
                    <FadeIn className="mt-8">
                      <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-xs sm:p-8">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                          <div className="space-y-4 lg:max-w-2xl">
                            {d.audiences && d.audiences.length > 0 && (
                              <div>
                                {d.audienceTitle && (
                                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand-primary)]">
                                    {d.audienceTitle}
                                  </p>
                                )}
                                <div className="flex flex-wrap gap-2">
                                  {d.audiences.map((aud, aIdx) => (
                                    <span
                                      key={aIdx}
                                      className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--site-bg)] px-3.5 py-1.5 text-xs font-semibold text-neutral-800"
                                    >
                                      {aud}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {(d.noteHeading || d.noteBody) && (
                              <div className="pt-1">
                                {d.noteHeading && (
                                  <h4 className="text-base font-bold text-neutral-950">
                                    {d.noteHeading}
                                  </h4>
                                )}
                                {d.noteBody && (
                                  <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                                    {d.noteBody}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 shrink-0">
                            {waUrl && (
                              <WhatsAppButton
                                href={waUrl}
                                label={d.whatsappButtonLabel || "Ask Us on WhatsApp"}
                                size="lg"
                              />
                            )}
                            {d.ctaText && d.ctaUrl && (
                              <Link
                                href={d.ctaUrl}
                                className="inline-flex h-12 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-5 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-50"
                              >
                                {d.ctaText}
                                <ArrowRight className="h-4 w-4" />
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    </FadeIn>
                  )}
                </div>
              </section>
            );
          }

          case "testimonials": {
            const testimonials = await getActiveTestimonials({
              limit: section.data.limit ?? 6,
              featuredOnly: section.data.featuredOnly,
            });
            if (testimonials.length === 0) return null;
            return (
              <section
                key={section.id}
                className="py-20 sm:py-24 bg-[var(--surface-muted)]/60 border-y border-[var(--border-subtle)]"
              >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div className="mb-12 max-w-2xl">
                    {section.subheading && (
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
                        {section.subheading}
                      </p>
                    )}
                    {section.heading && (
                      <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
                        {section.heading}
                      </h2>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {testimonials.map((t, i) => (
                      <FadeIn key={t._id} delay={i * 0.05}>
                        <div className="flex h-full flex-col rounded-2xl border border-[var(--border-subtle)] bg-white p-7">
                          <div className="flex items-center gap-0.5 text-amber-400">
                            {Array.from({ length: t.rating }).map((_, idx) => (
                              <Star key={idx} className="h-4 w-4 fill-current" />
                            ))}
                          </div>
                          <p className="mt-4 flex-1 text-sm leading-relaxed text-neutral-700">
                            &ldquo;{t.review}&rdquo;
                          </p>
                          {t.images && t.images.length > 0 && (
                            <TestimonialGallery
                              images={t.images}
                              customerName={t.customerName}
                            />
                          )}
                          <div className="mt-6 flex items-center gap-3 border-t border-neutral-100 pt-4">
                            {t.avatar ? (
                              <div className="relative h-10 w-10 overflow-hidden rounded-full bg-neutral-100">
                                <SafeImage
                                  src={t.avatar}
                                  alt={t.customerName}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand-primary)]/10 text-xs font-bold text-[var(--brand-primary)]">
                                {t.customerName.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <p className="text-sm font-semibold text-neutral-900">
                                {t.customerName}
                              </p>
                              <p className="text-xs text-neutral-500">
                                {[t.designation, t.company]
                                  .filter(Boolean)
                                  .join(", ")}
                              </p>
                            </div>
                          </div>
                        </div>
                      </FadeIn>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case "faq": {
            if (!section.data.items?.length) return null;
            const faqSchema = {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: section.data.items.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: item.answer,
                },
              })),
            };
            return (
              <section key={section.id} className="py-20 sm:py-24">
                <JsonLd data={faqSchema} />
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                  <div className="mb-10 text-center">
                    {section.subheading && (
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
                        {section.subheading}
                      </p>
                    )}
                    {section.heading && (
                      <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-950">
                        {section.heading}
                      </h2>
                    )}
                  </div>
                  <FaqAccordion items={section.data.items} />
                </div>
              </section>
            );
          }

          case "cta": {
            const d = section.data;
            const variant = d.variant || "dark";
            const shellClass =
              variant === "accent"
                ? "bg-[var(--brand-primary)] text-white"
                : variant === "light"
                  ? "bg-white border border-[var(--border-subtle)] text-neutral-900"
                  : "bg-[#111315] text-white";
            return (
              <section key={section.id} className="py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <FadeIn>
                    <div
                      className={cn(
                        "rounded-3xl px-8 py-14 text-center sm:px-16 sm:py-20",
                        shellClass
                      )}
                    >
                      {section.heading && (
                        <h2 className="mx-auto max-w-3xl font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl">
                          {section.heading}
                        </h2>
                      )}
                      {section.subheading && (
                        <p
                          className={cn(
                            "mx-auto mt-4 max-w-2xl text-base",
                            variant === "light"
                              ? "text-neutral-600"
                              : "text-neutral-200/90"
                          )}
                        >
                          {section.subheading}
                        </p>
                      )}
                      <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link
                          href={d.primaryCtaUrl}
                          className={cn(
                            "inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm font-semibold transition",
                            variant === "light"
                              ? "bg-[var(--brand-primary)] text-white hover:opacity-90"
                              : "bg-white text-neutral-950 hover:bg-neutral-100"
                          )}
                        >
                          {d.primaryCtaText}
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                        {d.secondaryCtaText && d.secondaryCtaUrl && (
                          <Link
                            href={d.secondaryCtaUrl}
                            className={cn(
                              "inline-flex h-12 items-center rounded-xl border px-6 text-sm font-semibold transition",
                              variant === "light"
                                ? "border-neutral-300 text-neutral-800 hover:bg-neutral-50"
                                : "border-white/30 text-white hover:bg-white/10"
                            )}
                          >
                            {d.secondaryCtaText}
                          </Link>
                        )}
                      </div>
                    </div>
                  </FadeIn>
                </div>
              </section>
            );
          }

          case "contact": {
            const showDetails = section.data.showDetails !== false;
            const waUrl = buildGeneralWhatsAppUrl(
              settings.whatsapp,
              settings.siteName
            );
            const callPhone =
              settings.contactPhone?.trim() ||
              settings.whatsapp?.phoneNumber?.trim() ||
              "";
            const telHref = buildTelHref(callPhone);
            const mapsUrl = buildGoogleMapsUrl(settings.address);
            return (
              <section key={section.id} className="py-20 sm:py-24">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div
                    className={cn(
                      "grid grid-cols-1 gap-12",
                      showDetails && "lg:grid-cols-5"
                    )}
                  >
                    {showDetails && (
                      <div className="space-y-6 lg:col-span-2">
                        {section.subheading && (
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
                            {section.subheading}
                          </p>
                        )}
                        <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-950">
                          {section.heading || "Get in touch"}
                        </h2>
                        <div className="space-y-4 text-sm text-neutral-600">
                          {telHref && (
                            <div className="flex items-start gap-3">
                              <Phone className="mt-0.5 h-5 w-5 text-[var(--brand-primary)]" />
                              <div>
                                <p className="font-semibold text-neutral-900">Phone / Call</p>
                                <a
                                  href={telHref}
                                  className="hover:text-[var(--brand-primary)] hover:underline"
                                >
                                  {callPhone}
                                </a>
                              </div>
                            </div>
                          )}
                          {settings.address && (
                            <div className="flex items-start gap-3">
                              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-primary)]" />
                              <div>
                                <p className="font-semibold text-neutral-900">Address</p>
                                <a
                                  href={mapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="hover:text-[var(--brand-primary)] hover:underline"
                                >
                                  {settings.address}
                                </a>
                              </div>
                            </div>
                          )}
                        </div>
                        {waUrl && (
                          <div className="pt-2">
                            <WhatsAppButton
                              href={waUrl}
                              label={settings.whatsapp?.buttonLabel || "Chat on WhatsApp"}
                            />
                          </div>
                        )}
                      </div>
                    )}
                    <div
                      className={cn(
                        "rounded-3xl border border-[var(--border-subtle)] bg-white p-6 sm:p-8 shadow-xs",
                        showDetails ? "lg:col-span-3" : "mx-auto w-full max-w-2xl"
                      )}
                    >
                      <EnquiryForm
                        source="section-contact"
                        submitLabel={section.data.submitLabel || "Send enquiry"}
                      />
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          default:
            return null;
        }
      })}
    </div>
  );
}
