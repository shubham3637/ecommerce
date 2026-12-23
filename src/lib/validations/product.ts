import { z } from "zod";
import { objectIdSchema, optionalUrlSchema, seoMetaSchema } from "./common";

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(100),
  slug: z.string().trim().max(120).optional().default(""),
  type: z.enum(["product", "blog", "service"]).default("product"),
  description: z.string().trim().max(500).optional().default(""),
  image: optionalUrlSchema,
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
});

export const updateCategorySchema = categorySchema.partial();

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(160),
  slug: z.string().trim().max(180).optional().default(""),
  sku: z.string().trim().max(64).optional().default(""),
  shortDescription: z.string().trim().max(320).optional().default(""),
  description: z.string().trim().max(20000).default(""),
  price: z.number().min(0, "Price cannot be negative"),
  compareAtPrice: z.number().min(0).nullable().optional().default(null),
  currency: z.string().trim().min(3).max(3).default("INR"),
  stock: z.number().int().min(0).default(0),
  category: objectIdSchema.nullable().optional().default(null),
  images: z
    .array(
      z.object({
        url: optionalUrlSchema.refine((v) => Boolean(v), "Image URL is required"),
        alt: z.string().trim().max(200).optional().default(""),
      })
    )
    .max(12)
    .default([]),
  specifications: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(200),
      })
    )
    .max(20)
    .optional()
    .default([]),
  variants: z
    .array(
      z.object({
        label: z.string().trim().min(1, "Size/variant label is required").max(80),
        price: z.number().min(0, "Price cannot be negative"),
        compareAtPrice: z.number().min(0).nullable().optional().default(null),
        stock: z.number().int().min(0).optional().default(0),
        sku: z.string().trim().max(64).optional().default(""),
      })
    )
    .max(30)
    .optional()
    .default([]),
  featured: z.boolean().default(false),
  whatsappMessage: z.string().trim().max(1000).optional().default(""),
  status: z.enum(["draft", "published"]).default("draft"),
  seo: seoMetaSchema,
});

export const updateProductSchema = productSchema.partial();
