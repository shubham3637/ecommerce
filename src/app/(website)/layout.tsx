import { Header } from "@/components/website/Header";
import { Footer } from "@/components/website/Footer";
import { PageViewTracker } from "@/components/website/PageViewTracker";
import { FloatingSocialButtons } from "@/components/website/FloatingSocialButtons";
import { getWebsiteSettings } from "@/services/settings";
import { getAllPublishedPages } from "@/services/public-data";
import { buildGeneralWhatsAppUrl } from "@/lib/utils/whatsapp";
import type { NavLinkItem } from "@/types";

export const dynamic = "force-dynamic";

export default async function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ settings }, pages] = await Promise.all([
    getWebsiteSettings(),
    getAllPublishedPages(),
  ]);

  const extraNavPages: NavLinkItem[] = pages
    .filter((p) => p.showInNav && p.slug !== "home")
    .map((p) => ({
      label: p.title,
      href: `/${p.slug}`,
    }));

  const floatingWaUrl = settings.whatsapp?.showFloatingButton
    ? buildGeneralWhatsAppUrl(settings.whatsapp, settings.siteName)
    : null;
  const floatingInstagramUrl =
    settings.features?.showFloatingInstagram !== false &&
    settings.socialLinks?.instagram?.trim()
      ? settings.socialLinks.instagram.trim()
      : null;
  const floatingCallPhone =
    settings.features?.showFloatingCall !== false
      ? settings.contactPhone?.trim() || settings.whatsapp?.phoneNumber?.trim() || null
      : null;

  return (
    <>
      <div className="flex min-h-screen flex-col">
        <PageViewTracker enabled={settings.analyticsEnabled} />
        <Header settings={settings} extraNavPages={extraNavPages} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
      </div>
      <FloatingSocialButtons
        whatsappUrl={floatingWaUrl}
        whatsappLabel={settings.whatsapp?.buttonLabel || "Inquire on WhatsApp"}
        instagramUrl={floatingInstagramUrl}
        callPhone={floatingCallPhone}
      />
    </>
  );
}
