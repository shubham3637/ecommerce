import mongoose, { Schema, type Document, type Model } from "mongoose";
import type {
  NavLinkItem,
  SearchVerification,
  SeoMeta,
  SiteFeatures,
  SocialLinks,
  ThemeColors,
  WhatsAppSettings,
} from "@/types";

export interface IWebsiteSettings extends Document {
  key: string;
  siteName: string;
  tagline: string;
  logo: string;
  favicon: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  businessHours: string;
  socialLinks: SocialLinks;
  headerNav: NavLinkItem[];
  headerCtaText: string;
  headerCtaUrl: string;
  footerDescription: string;
  footerLinks: NavLinkItem[];
  copyrightText: string;
  themeColors: ThemeColors;
  seoDefaults: SeoMeta;
  verification: SearchVerification;
  features: SiteFeatures;
  whatsapp: WhatsAppSettings;
  analyticsEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NavLinkSchema = new Schema<NavLinkItem>(
  {
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
    external: { type: Boolean, default: false },
  },
  { _id: false }
);

const WebsiteSettingsSchema = new Schema<IWebsiteSettings>(
  {
    key: { type: String, default: "default", unique: true },
    siteName: { type: String, required: true, default: "Atelier Commerce" },
    tagline: { type: String, default: "" },
    logo: { type: String, default: "" },
    favicon: { type: String, default: "" },
    contactEmail: { type: String, default: "" },
    contactPhone: { type: String, default: "" },
    address: { type: String, default: "" },
    businessHours: { type: String, default: "" },
    socialLinks: {
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      twitter: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      youtube: { type: String, default: "" },
      github: { type: String, default: "" },
    },
    headerNav: { type: [NavLinkSchema], default: [] },
    headerCtaText: { type: String, default: "" },
    headerCtaUrl: { type: String, default: "" },
    footerDescription: { type: String, default: "" },
    footerLinks: { type: [NavLinkSchema], default: [] },
    copyrightText: { type: String, default: "" },
    themeColors: {
      primary: { type: String, default: "#1b4332" },
      secondary: { type: String, default: "#111315" },
      accent: { type: String, default: "#b45309" },
      background: { type: String, default: "#faf9f7" },
      foreground: { type: String, default: "#111315" },
    },
    seoDefaults: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      keywords: { type: [String], default: [] },
      ogImage: { type: String, default: "" },
      ogTitle: { type: String, default: "" },
      ogDescription: { type: String, default: "" },
      canonicalUrl: { type: String, default: "" },
      robotsIndex: { type: Boolean, default: true },
      robotsFollow: { type: Boolean, default: true },
    },
    verification: {
      google: { type: String, default: "" },
      bing: { type: String, default: "" },
      yandex: { type: String, default: "" },
      googleAnalyticsId: { type: String, default: "" },
      googleTagManagerId: { type: String, default: "" },
      twitterHandle: { type: String, default: "" },
    },
    features: {
      showServices: { type: Boolean, default: false },
      showBlogs: { type: Boolean, default: false },
      showFloatingInstagram: { type: Boolean, default: true },
      showFloatingCall: { type: Boolean, default: true },
    },
    whatsapp: {
      enabled: { type: Boolean, default: true },
      phoneNumber: { type: String, default: "" },
      buttonLabel: { type: String, default: "Inquire on WhatsApp" },
      defaultMessage: { type: String, default: "" },
      productMessageTemplate: { type: String, default: "" },
      showFloatingButton: { type: Boolean, default: true },
    },
    analyticsEnabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const WebsiteSettings: Model<IWebsiteSettings> =
  mongoose.models.WebsiteSettings ||
  mongoose.model<IWebsiteSettings>("WebsiteSettings", WebsiteSettingsSchema);

export default WebsiteSettings;
