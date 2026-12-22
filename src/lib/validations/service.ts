import { z } from "zod";
import { optionalUrlSchema, seoMetaSchema } from "./common";

export const serviceSchema = z.object({
  title: z.string().trim().min(2, "Service title is required").max(160),
  slug: z.string().trim().max(180).optional().default(""),
  shortDescription: z.string().trim().max(320).optional().default(""),
  description: z.string().trim().max(20000).default(""),
  icon: z.string().trim().max(40).optional().default("Briefcase"),
  image: optionalUrlSchema,
  features: z.array(z.string().trim().max(160)).max(12).optional().default([]),
  priceLabel: z.string().trim().max(80).optional().default(""),
  displayOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  seo: seoMetaSchema,
});

export const updateServiceSchema = serviceSchema.partial();
