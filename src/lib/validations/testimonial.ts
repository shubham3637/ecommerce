import { z } from "zod";
import { optionalUrlSchema } from "./common";

export const testimonialSchema = z.object({
  customerName: z.string().trim().min(2, "Customer name is required").max(120),
  designation: z.string().trim().max(120).optional().default(""),
  company: z.string().trim().max(120).optional().default(""),
  avatar: optionalUrlSchema,
  images: z
    .array(
      z.object({
        url: optionalUrlSchema.refine((v) => Boolean(v), "Image URL is required"),
        alt: z.string().trim().max(200).optional().default(""),
      })
    )
    .max(10, "Maximum 10 images allowed per review")
    .optional()
    .default([]),
  rating: z.number().int().min(1).max(5).default(5),
  review: z.string().trim().min(10, "Review must be at least 10 characters").max(1500),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
});

export const updateTestimonialSchema = testimonialSchema.partial();
