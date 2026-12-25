import { z } from "zod";
import { optionalUrlSchema, seoMetaSchema } from "./common";

const hexColor = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Must be a valid hex color");

const navLinkSchema = z.object({
  label: z.string().trim().min(1).max(40),
  href: optionalUrlSchema.refine((v) => Boolean(v), "Link URL is required"),
  external: z.boolean().optional().default(false),
});

export const settingsSchema = z.object({
  siteName: z.string().trim().min(1).max(100),
  tagline: z.string().trim().max(200).optional().default(""),
  logo: optionalUrlSchema,
  favicon: optionalUrlSchema,
  contactEmail: z.string().trim().email().or(z.literal("")).optional().default(""),
  contactPhone: z.string().trim().max(40).optional().default(""),
  address: z.string().trim().max(300).optional().default(""),
  businessHours: z.string().trim().max(200).optional().default(""),
  socialLinks: z
    .object({
      facebook: optionalUrlSchema,
      instagram: optionalUrlSchema,
      twitter: optionalUrlSchema,
      linkedin: optionalUrlSchema,
      youtube: optionalUrlSchema,
      github: optionalUrlSchema,
    })
    .optional()
    .default({
      facebook: "",
      instagram: "",
      twitter: "",
      linkedin: "",
      youtube: "",
      github: "",
    }),
  headerNav: z.array(navLinkSchema).max(10).optional().default([]),
  headerCtaText: z.string().trim().max(40).optional().default(""),
  headerCtaUrl: optionalUrlSchema,
  footerDescription: z.string().trim().max(500).optional().default(""),
  footerLinks: z.array(navLinkSchema).max(16).optional().default([]),
  copyrightText: z.string().trim().max(160).optional().default(""),
  themeColors: z
    .object({
      primary: hexColor,
      secondary: hexColor,
      accent: hexColor,
      background: hexColor,
      foreground: hexColor,
    })
    .optional(),
  seoDefaults: seoMetaSchema,
  verification: z
    .object({
      google: z.string().trim().max(200).optional().default(""),
      bing: z.string().trim().max(200).optional().default(""),
      yandex: z.string().trim().max(200).optional().default(""),
      googleAnalyticsId: z
        .string()
        .trim()
        .regex(/^(|G-[A-Z0-9]+)$/i, "Must look like G-XXXXXXXXXX")
        .optional()
        .default(""),
      googleTagManagerId: z
        .string()
        .trim()
        .regex(/^(|GTM-[A-Z0-9]+)$/i, "Must look like GTM-XXXXXXX")
        .optional()
        .default(""),
      twitterHandle: z.string().trim().max(60).optional().default(""),
    })
    .optional()
    .default({
      google: "",
      bing: "",
      yandex: "",
      googleAnalyticsId: "",
      googleTagManagerId: "",
      twitterHandle: "",
    }),
  features: z
    .object({
      showServices: z.boolean().optional().default(false),
      showBlogs: z.boolean().optional().default(false),
      showFloatingInstagram: z.boolean().optional().default(true),
      showFloatingCall: z.boolean().optional().default(true),
    })
    .optional()
    .default({
      showServices: false,
      showBlogs: false,
      showFloatingInstagram: true,
      showFloatingCall: true,
    }),
  whatsapp: z
    .object({
      enabled: z.boolean().optional().default(true),
      phoneNumber: z.string().trim().max(30).optional().default(""),
      buttonLabel: z.string().trim().max(60).optional().default("Inquire on WhatsApp"),
      defaultMessage: z.string().trim().max(1000).optional().default(""),
      productMessageTemplate: z.string().trim().max(1200).optional().default(""),
      showFloatingButton: z.boolean().optional().default(true),
    })
    .optional()
    .default({
      enabled: true,
      phoneNumber: "",
      buttonLabel: "Inquire on WhatsApp",
      defaultMessage: "",
      productMessageTemplate: "",
      showFloatingButton: true,
    }),
  analyticsEnabled: z.boolean().optional().default(true),
});
