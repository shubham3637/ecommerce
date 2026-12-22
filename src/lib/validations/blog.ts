import { z } from "zod";
import { objectIdSchema, optionalUrlSchema, seoMetaSchema } from "./common";

export const blogSchema = z.object({
  title: z.string().trim().min(2, "Blog title is required").max(200),
  slug: z.string().trim().max(200).optional().default(""),
  excerpt: z.string().trim().max(500).optional().default(""),
  content: z.string().trim().min(10, "Content is required").max(100000),
  featuredImage: optionalUrlSchema,
  featuredImageAlt: z.string().trim().max(200).optional().default(""),
  category: objectIdSchema.nullable().optional().default(null),
  tags: z.array(z.string().trim().max(40)).max(15).optional().default([]),
  authorName: z.string().trim().max(100).optional().default(""),
  status: z.enum(["draft", "published"]).default("draft"),
  publishedAt: z.string().datetime().nullable().optional(),
  seo: seoMetaSchema,
});

export const updateBlogSchema = blogSchema.partial();
