import type { Metadata } from "next";
import { Clock, ExternalLink, MapPin, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/website/EnquiryForm";
import { SectionRenderer } from "@/components/website/SectionRenderer";
import { WhatsAppButton } from "@/components/website/WhatsAppButton";
import { JsonLd } from "@/components/common/JsonLd";
import { getWebsiteSettings } from "@/services/settings";
import { getPublishedPageBySlug } from "@/services/public-data";
import { buildGoogleMapsUrl, buildTelHref } from "@/lib/utils/format";
import { buildPageMetadata, getSiteUrl } from "@/lib/utils/seo";
import { buildGeneralWhatsAppUrl } from "@/lib/utils/whatsapp";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [{ settings }, page] = await Promise.all([
    getWebsiteSettings(),
    getPublishedPageBySlug("contact"),
  ]);
  return buildPageMetadata(page?.seo, settings, {
    title: page?.title || "Contact Us",
    description:
      page?.summary || `Get in touch with ${settings.siteName}.`,
    path: "/contact",
  });
}

export default async function ContactPage() {
  const [{ settings }, page] = await Promise.all([
    getWebsiteSettings(),
    getPublishedPageBySlug("contact"),
  ]);

  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: page?.title || "Contact Us",
    description: page?.summary || `Get in touch with ${settings.siteName}.`,
    url: `${getSiteUrl()}/contact`,
    inLanguage: "en-IN",
  };

  if (page && page.sections.some((s) => s.enabled !== false)) {
    return (
      <>
        <JsonLd data={contactSchema} />
        <SectionRenderer sections={page.sections} settings={settings} />
      </>
    );
  }

  const whatsappUrl = buildGeneralWhatsAppUrl(settings.whatsapp, settings.siteName);
  const callPhone =
    settings.contactPhone?.trim() || settings.whatsapp?.phoneNumber?.trim() || "";
  const telHref = buildTelHref(callPhone);
  const mapsUrl = buildGoogleMapsUrl(settings.address);

  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <JsonLd data={contactSchema} />
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
            Contact
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-neutral-950">
            Let&apos;s talk about your next step
          </h1>
          <p className="text-base leading-relaxed text-neutral-600">
            Send us a message with your questions, product enquiries, or project scope. Every enquiry is stored securely and reviewed by our team.
          </p>

          <div className="space-y-4 pt-4 text-sm text-neutral-700">
            {telHref && (
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 text-[var(--brand-primary)]" />
                <div>
                  <p className="font-semibold text-neutral-900">Phone / Call</p>
                  <a href={telHref} className="hover:text-[var(--brand-primary)] hover:underline">
                    {callPhone}
                  </a>
                </div>
              </div>
            )}
            {settings.address && (
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-primary)]" />
                <div>
                  <p className="font-semibold text-neutral-900">Studio Address</p>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block hover:text-[var(--brand-primary)] hover:underline"
                  >
                    {settings.address}
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)]">
                      Open in Google Maps <ExternalLink className="h-3 w-3" />
                    </span>
                  </a>
                </div>
              </div>
            )}
            {settings.businessHours && (
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 text-[var(--brand-primary)]" />
                <div>
                  <p className="font-semibold text-neutral-900">Hours</p>
                  <p>{settings.businessHours}</p>
                </div>
              </div>
            )}
          </div>

          {whatsappUrl && (
            <div className="pt-2">
              <WhatsAppButton
                href={whatsappUrl}
                label={settings.whatsapp?.buttonLabel || "Chat on WhatsApp"}
                size="lg"
              />
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-xs sm:p-10 lg:col-span-3">
          <EnquiryForm source="contact-page" />
        </div>
      </div>
    </div>
  );
}
