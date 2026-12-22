import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { getWebsiteSettings } from "@/services/settings";
import { buildPageMetadata, getSiteUrl } from "@/lib/utils/seo";
import "./globals.css";

export const dynamic = "force-dynamic";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getWebsiteSettings();
  const base = buildPageMetadata(settings.seoDefaults, settings, {
    title: settings.siteName,
    description: settings.tagline,
    path: "/",
  });

  const v = settings.verification;
  const verification: Metadata["verification"] =
    v?.google || v?.yandex || v?.bing
      ? {
          ...(v.google ? { google: v.google } : {}),
          ...(v.yandex ? { yandex: v.yandex } : {}),
          ...(v.bing ? { other: { "msvalidate.01": v.bing } } : {}),
        }
      : undefined;

  return {
    ...base,
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: settings.seoDefaults?.title || settings.siteName,
      template: `%s | ${settings.siteName}`,
    },
    icons: settings.favicon ? { icon: settings.favicon } : undefined,
    verification,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings } = await getWebsiteSettings();
  const gaId = settings.verification?.googleAnalyticsId?.trim();
  const gtmId = settings.verification?.googleTagManagerId?.trim();

  const themeStyle = {
    "--brand-primary": settings.themeColors.primary,
    "--brand-secondary": settings.themeColors.secondary,
    "--brand-accent": settings.themeColors.accent,
    "--site-bg": settings.themeColors.background,
    "--site-fg": settings.themeColors.foreground,
  } as React.CSSProperties;

  return (
    <html
      lang="en-IN"
      className={`${inter.variable} ${jakarta.variable}`}
      style={themeStyle}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen antialiased overflow-x-clip"
      >
        {children}
        <Toaster position="top-right" richColors closeButton />

        {gaId && /^G-[A-Z0-9]+$/i.test(gaId) && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        )}

        {gtmId && /^GTM-[A-Z0-9]+$/i.test(gtmId) && (
          <Script id="gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
          </Script>
        )}
      </body>
    </html>
  );
}
