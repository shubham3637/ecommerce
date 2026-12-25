import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { SafeImage } from "@/components/website/SafeImage";
import { buildGeneralWhatsAppUrl } from "@/lib/utils/whatsapp";
import type { WebsiteSettingsDTO } from "@/types";

export function Footer({ settings }: { settings: WebsiteSettingsDTO }) {
  const year = new Date().getFullYear();
  const instagramUrl = settings.socialLinks?.instagram?.trim() || "";
  const whatsappUrl = buildGeneralWhatsAppUrl(settings.whatsapp, settings.siteName);
  const callPhone =
    settings.contactPhone?.trim() || settings.whatsapp?.phoneNumber?.trim() || "";
  const cleanCallHref = callPhone
    ? `tel:${callPhone.replace(/[^\d+]/g, "")}`
    : "";
  const showServices = settings.features?.showServices ?? false;
  const showBlogs = settings.features?.showBlogs ?? false;
  const visibleFooterLinks = settings.footerLinks.filter((link) => {
    const href = link.href.toLowerCase();
    if (!showServices && (href === "/services" || href.startsWith("/services/"))) return false;
    if (!showBlogs && (href === "/blog" || href.startsWith("/blog/"))) return false;
    return true;
  });

  return (
    <footer className="border-t border-white/10 bg-[#111315] text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4 lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              {settings.logo ? (
                <div className="relative h-20 w-60 sm:h-24 sm:w-72 brightness-0 invert">
                  <SafeImage
                    src={settings.logo}
                    alt={settings.siteName}
                    fill
                    className="object-contain object-left"
                  />
                </div>
              ) : (
                <>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-xs font-bold text-white">
                    {settings.siteName.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="font-[family-name:var(--font-display)] text-lg font-bold text-white">
                    {settings.siteName}
                  </span>
                </>
              )}
            </Link>
            {(settings.footerDescription || settings.tagline) && (
              <p className="max-w-md text-sm leading-relaxed text-neutral-400">
                {settings.footerDescription || settings.tagline}
              </p>
            )}
            {(instagramUrl || whatsappUrl || cleanCallHref) && (
              <div className="flex flex-wrap gap-2.5 pt-2">
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3.5 py-2 text-xs font-medium text-neutral-200 transition hover:border-pink-400/60 hover:bg-gradient-to-r hover:from-[#f09433] hover:via-[#dc2743] hover:to-[#bc1888] hover:text-white"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                    <span>Instagram</span>
                  </a>
                )}
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3.5 py-2 text-xs font-medium text-neutral-200 transition hover:border-[#128C7E]/80 hover:bg-[#128C7E] hover:text-white"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5">
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.14-1.18-.06-.1-.22-.16-.47-.29z" />
                    </svg>
                    <span>WhatsApp</span>
                  </a>
                )}
                {cleanCallHref && (
                  <a
                    href={cleanCallHref}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3.5 py-2 text-xs font-medium text-neutral-200 transition hover:border-blue-500/80 hover:bg-blue-600 hover:text-white"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Call</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5">
              {visibleFooterLinks.map((link) => (
                <li key={`${link.href}-${link.label}`}>
                  <Link
                    href={link.href}
                    className="text-sm text-neutral-300 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-neutral-400">
              {settings.contactEmail && (
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="hover:text-white transition"
                  >
                    {settings.contactEmail}
                  </a>
                </li>
              )}
              {settings.contactPhone && (
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
                  <a
                    href={`tel:${settings.contactPhone}`}
                    className="hover:text-white transition"
                  >
                    {settings.contactPhone}
                  </a>
                </li>
              )}
              {settings.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
                  <span>{settings.address}</span>
                </li>
              )}
              {!settings.contactEmail &&
                !settings.contactPhone &&
                !settings.address && (
                  <li className="text-xs text-neutral-500">
                    Contact information coming soon.
                  </li>
                )}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row">
          <p>
            {settings.copyrightText ||
              `© ${year} ${settings.siteName}. All rights reserved.`}
          </p>
          <p className="text-neutral-500">
            Built with craft &amp; care
          </p>
        </div>
      </div>
    </footer>
  );
}
