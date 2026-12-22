import { z } from "zod";

export const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/") || val.startsWith("#")) return true;
      try {
        const u = new URL(val);
        return ["http:", "https:", "mailto:", "tel:"].includes(u.protocol);
      } catch {
        return false;
      }
    },
    { message: "Must be a valid relative path or http(s) URL" }
  )
  .optional()
  .default("");

export const seoMetaSchema = z
  .object({
    title: z.string().trim().max(120).optional().default(""),
    description: z.string().trim().max(320).optional().default(""),
    keywords: z.array(z.string().trim().max(50)).max(25).optional().default([]),
    ogImage: optionalUrlSchema,
    ogTitle: z.string().trim().max(120).optional().default(""),
    ogDescription: z.string().trim().max(320).optional().default(""),
    canonicalUrl: optionalUrlSchema,
    robotsIndex: z.boolean().optional().default(true),
    robotsFollow: z.boolean().optional().default(true),
  })
  .optional()
  .default({
    title: "",
    description: "",
    keywords: [],
    ogImage: "",
    ogTitle: "",
    ogDescription: "",
    canonicalUrl: "",
    robotsIndex: true,
    robotsFollow: true,
  });

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid identifier format");
