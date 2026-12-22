import { z } from "zod";
import { optionalUrlSchema } from "./common";

export const bannerSchema = z.object({
  heading: z.string().trim().min(2, "Heading is required").max(160),
  subheading: z.string().trim().max(120).optional().default(""),
  description: z.string().trim().max(500).optional().default(""),
  desktopImage: optionalUrlSchema.refine(
    (v) => Boolean(v),
    "Desktop banner image is required"
  ),
  mobileImage: optionalUrlSchema,
  ctaText: z.string().trim().max(60).optional().default(""),
  ctaUrl: optionalUrlSchema,
  secondaryCtaText: z.string().trim().max(60).optional().default(""),
  secondaryCtaUrl: optionalUrlSchema,
  displayOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const updateBannerSchema = bannerSchema.partial();
