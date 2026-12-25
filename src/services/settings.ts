import { connectDB } from "@/lib/mongodb";
import WebsiteSettings from "@/models/WebsiteSettings";
import type { WebsiteSettingsDTO } from "@/types";

export const NEUTRAL_DEFAULT_SETTINGS: WebsiteSettingsDTO = {
  siteName: "Site Platform",
  tagline: "Curated modern goods, design services, and editorial insight.",
  logo: "",
  favicon: "",
  contactEmail: "",
  contactPhone: "",
  address: "",
  businessHours: "",
  socialLinks: {},
  headerNav: [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    { label: "Services", href: "/services" },
    { label: "Blog", href: "/blog" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  headerCtaText: "Get in Touch",
  headerCtaUrl: "/contact",
  footerDescription: "",
  footerLinks: [
    { label: "Products", href: "/products" },
    { label: "Services", href: "/services" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ],
  copyrightText: "",
  themeColors: {
    primary: "#1b4332",
    secondary: "#111315",
    accent: "#b45309",
    background: "#faf9f7",
    foreground: "#111315",
  },
  seoDefaults: {
    title: "",
    description: "",
    keywords: [],
    ogImage: "",
    ogTitle: "",
    ogDescription: "",
    canonicalUrl: "",
    robotsIndex: true,
    robotsFollow: true,
  },
  verification: {
    google: "",
    bing: "",
    yandex: "",
    googleAnalyticsId: "",
    googleTagManagerId: "",
    twitterHandle: "",
  },
  features: {
    showServices: false,
    showBlogs: false,
    showFloatingInstagram: true,
    showFloatingCall: true,
  },
  whatsapp: {
    enabled: true,
    phoneNumber: "",
    buttonLabel: "Inquire on WhatsApp",
    defaultMessage: "Hello {{siteName}}, I would like to inquire about your products.",
    productMessageTemplate:
      "Hello {{siteName}}, I am interested in *{{productName}}* ({{price}}).\nSKU: {{sku}}\nLink: {{productUrl}}\nPlease share availability and details.",
    showFloatingButton: true,
  },
  analyticsEnabled: true,
};

export async function getWebsiteSettings(): Promise<{
  settings: WebsiteSettingsDTO;
  configured: boolean;
  dbConnected: boolean;
}> {
  try {
    await connectDB();
    const doc = await WebsiteSettings.findOne({ key: "default" }).lean();
    if (!doc) {
      return {
        settings: NEUTRAL_DEFAULT_SETTINGS,
        configured: false,
        dbConnected: true,
      };
    }
    return {
      settings: {
        _id: String(doc._id),
        siteName: doc.siteName,
        tagline: doc.tagline || "",
        logo: doc.logo || "",
        favicon: doc.favicon || "",
        contactEmail: doc.contactEmail || "",
        contactPhone: doc.contactPhone || "",
        address: doc.address || "",
        businessHours: doc.businessHours || "",
        socialLinks: doc.socialLinks || {},
        headerNav: doc.headerNav || [],
        headerCtaText: doc.headerCtaText || "",
        headerCtaUrl: doc.headerCtaUrl || "",
        footerDescription: doc.footerDescription || "",
        footerLinks: doc.footerLinks || [],
        copyrightText: doc.copyrightText || "",
        themeColors: {
          primary: doc.themeColors?.primary || "#1b4332",
          secondary: doc.themeColors?.secondary || "#111315",
          accent: doc.themeColors?.accent || "#b45309",
          background: doc.themeColors?.background || "#faf9f7",
          foreground: doc.themeColors?.foreground || "#111315",
        },
        seoDefaults: {
          title: doc.seoDefaults?.title || "",
          description: doc.seoDefaults?.description || "",
          keywords: doc.seoDefaults?.keywords || [],
          ogImage: doc.seoDefaults?.ogImage || "",
          ogTitle: doc.seoDefaults?.ogTitle || "",
          ogDescription: doc.seoDefaults?.ogDescription || "",
          canonicalUrl: doc.seoDefaults?.canonicalUrl || "",
          robotsIndex: doc.seoDefaults?.robotsIndex ?? true,
          robotsFollow: doc.seoDefaults?.robotsFollow ?? true,
        },
        verification: {
          google: doc.verification?.google || "",
          bing: doc.verification?.bing || "",
          yandex: doc.verification?.yandex || "",
          googleAnalyticsId: doc.verification?.googleAnalyticsId || "",
          googleTagManagerId: doc.verification?.googleTagManagerId || "",
          twitterHandle: doc.verification?.twitterHandle || "",
        },
        features: {
          showServices: doc.features?.showServices ?? false,
          showBlogs: doc.features?.showBlogs ?? false,
          showFloatingInstagram: doc.features?.showFloatingInstagram ?? true,
          showFloatingCall: doc.features?.showFloatingCall ?? true,
        },
        whatsapp: {
          enabled: doc.whatsapp?.enabled ?? true,
          phoneNumber: doc.whatsapp?.phoneNumber || "",
          buttonLabel: doc.whatsapp?.buttonLabel || "Inquire on WhatsApp",
          defaultMessage:
            doc.whatsapp?.defaultMessage ||
            "Hello {{siteName}}, I would like to inquire about your products.",
          productMessageTemplate:
            doc.whatsapp?.productMessageTemplate ||
            "Hello {{siteName}}, I am interested in *{{productName}}* ({{price}}).\nSKU: {{sku}}\nLink: {{productUrl}}\nPlease share availability and details.",
          showFloatingButton: doc.whatsapp?.showFloatingButton ?? true,
        },
        analyticsEnabled: doc.analyticsEnabled ?? true,
      },
      configured: true,
      dbConnected: true,
    };
  } catch {
    return {
      settings: NEUTRAL_DEFAULT_SETTINGS,
      configured: false,
      dbConnected: false,
    };
  }
}
