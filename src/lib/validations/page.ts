import { z } from "zod";
import { optionalUrlSchema, seoMetaSchema } from "./common";

const baseSection = z.object({
  id: z.string().min(1).max(64),
  order: z.number().int().min(0).default(0),
  enabled: z.boolean().default(true),
  heading: z.string().trim().max(200).optional().default(""),
  subheading: z.string().trim().max(600).optional().default(""),
});

const heroSectionSchema = baseSection.extend({
  type: z.literal("hero"),
  data: z.object({
    badge: z.string().trim().max(80).optional().default(""),
    primaryCtaText: z.string().trim().max(80).optional().default(""),
    primaryCtaUrl: optionalUrlSchema,
    secondaryCtaText: z.string().trim().max(80).optional().default(""),
    secondaryCtaUrl: optionalUrlSchema,
    image: optionalUrlSchema,
    imageAlt: z.string().trim().max(200).optional().default(""),
    alignment: z.enum(["left", "center"]).optional().default("left"),
  }),
});

const textImageSectionSchema = baseSection.extend({
  type: z.literal("text_image"),
  data: z.object({
    body: z.string().trim().max(5000).default(""),
    image: optionalUrlSchema,
    imageAlt: z.string().trim().max(200).optional().default(""),
    imagePosition: z.enum(["left", "right"]).optional().default("right"),
    ctaText: z.string().trim().max(80).optional().default(""),
    ctaUrl: optionalUrlSchema,
    highlights: z.array(z.string().trim().max(160)).max(10).optional().default([]),
  }),
});

const gallerySectionSchema = baseSection.extend({
  type: z.literal("gallery"),
  data: z.object({
    images: z
      .array(
        z.object({
          url: optionalUrlSchema.refine((v) => Boolean(v), "Image URL is required"),
          alt: z.string().trim().max(200).default(""),
          caption: z.string().trim().max(240).optional().default(""),
        })
      )
      .max(24)
      .default([]),
    columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).optional().default(3),
  }),
});

const featuresSectionSchema = baseSection.extend({
  type: z.literal("features"),
  data: z.object({
    items: z
      .array(
        z.object({
          icon: z.string().trim().max(40).optional().default("Sparkles"),
          title: z.string().trim().min(1).max(120),
          description: z.string().trim().max(400).default(""),
        })
      )
      .max(12)
      .default([]),
  }),
});

const servicesSectionSchema = baseSection.extend({
  type: z.literal("services"),
  data: z.object({
    limit: z.number().int().min(1).max(24).optional().default(6),
    showCta: z.boolean().optional().default(true),
    ctaText: z.string().trim().max(80).optional().default("View all services"),
    ctaUrl: optionalUrlSchema,
  }),
});

const productsSectionSchema = baseSection.extend({
  type: z.literal("products"),
  data: z.object({
    limit: z.number().int().min(1).max(24).optional().default(8),
    featuredOnly: z.boolean().optional().default(false),
    categorySlug: z.string().trim().max(120).optional().default(""),
    showCta: z.boolean().optional().default(true),
    ctaText: z.string().trim().max(80).optional().default("Explore catalog"),
    ctaUrl: optionalUrlSchema,
  }),
});

const pricingSectionSchema = baseSection.extend({
  type: z.literal("pricing"),
  data: z.object({
    materialLabel: z.string().trim().max(120).optional().default(""),
    noteTitle: z.string().trim().max(160).optional().default(""),
    noteDescription: z.string().trim().max(500).optional().default(""),
    whatsappButtonLabel: z.string().trim().max(80).optional().default("Get Quote on WhatsApp"),
    showEstimator: z.boolean().optional().default(true),
    currency: z.string().trim().max(10).optional().default("INR"),
    tiers: z
      .array(
        z.object({
          label: z.string().trim().min(1).max(80),
          price: z.number().min(0),
          unit: z.string().trim().max(40).optional().default("sq. ft."),
          badge: z.string().trim().max(60).optional().default(""),
          popular: z.boolean().optional().default(false),
          description: z.string().trim().max(300).optional().default(""),
          highlights: z.array(z.string().trim().max(160)).max(8).optional().default([]),
          depthPercent: z.number().min(5).max(100).optional().default(50),
        })
      )
      .max(12)
      .default([]),
  }),
});

const whatWeDoSectionSchema = baseSection.extend({
  type: z.literal("what_we_do"),
  data: z.object({
    introParagraphs: z.array(z.string().trim().max(1200)).max(6).optional().default([]),
    categories: z
      .array(
        z.object({
          icon: z.string().trim().max(40).optional().default("Layers"),
          title: z.string().trim().min(1).max(120),
          subtitle: z.string().trim().max(120).optional().default(""),
          description: z.string().trim().max(1000).default(""),
          bullets: z.array(z.string().trim().max(200)).max(10).optional().default([]),
          ctaText: z.string().trim().max(80).optional().default(""),
          ctaUrl: optionalUrlSchema,
        })
      )
      .max(8)
      .default([]),
    processTitle: z.string().trim().max(160).optional().default(""),
    processSubtitle: z.string().trim().max(240).optional().default(""),
    steps: z
      .array(
        z.object({
          title: z.string().trim().min(1).max(120),
          description: z.string().trim().max(400).default(""),
        })
      )
      .max(8)
      .optional()
      .default([]),
    audienceTitle: z.string().trim().max(160).optional().default(""),
    audiences: z.array(z.string().trim().max(80)).max(16).optional().default([]),
    noteHeading: z.string().trim().max(160).optional().default(""),
    noteBody: z.string().trim().max(800).optional().default(""),
    ctaText: z.string().trim().max(80).optional().default(""),
    ctaUrl: optionalUrlSchema,
    showWhatsAppButton: z.boolean().optional().default(true),
    whatsappButtonLabel: z.string().trim().max(80).optional().default("Ask Us on WhatsApp"),
  }),
});

const processSectionSchema = baseSection.extend({
  type: z.literal("process"),
  data: z.object({
    steps: z
      .array(
        z.object({
          title: z.string().trim().min(1).max(120),
          description: z.string().trim().max(400).default(""),
        })
      )
      .max(8)
      .default([]),
    audienceTitle: z.string().trim().max(160).optional().default(""),
    audiences: z.array(z.string().trim().max(80)).max(16).optional().default([]),
    noteHeading: z.string().trim().max(160).optional().default(""),
    noteBody: z.string().trim().max(800).optional().default(""),
    ctaText: z.string().trim().max(80).optional().default(""),
    ctaUrl: optionalUrlSchema,
    showWhatsAppButton: z.boolean().optional().default(true),
    whatsappButtonLabel: z.string().trim().max(80).optional().default("Ask Us on WhatsApp"),
  }),
});

const testimonialsSectionSchema = baseSection.extend({
  type: z.literal("testimonials"),
  data: z.object({
    limit: z.number().int().min(1).max(12).optional().default(6),
    featuredOnly: z.boolean().optional().default(false),
  }),
});

const faqSectionSchema = baseSection.extend({
  type: z.literal("faq"),
  data: z.object({
    items: z
      .array(
        z.object({
          question: z.string().trim().min(1).max(300),
          answer: z.string().trim().min(1).max(1500),
        })
      )
      .max(20)
      .default([]),
  }),
});

const ctaSectionSchema = baseSection.extend({
  type: z.literal("cta"),
  data: z.object({
    primaryCtaText: z.string().trim().min(1).max(80),
    primaryCtaUrl: optionalUrlSchema.refine((v) => Boolean(v), "URL is required"),
    secondaryCtaText: z.string().trim().max(80).optional().default(""),
    secondaryCtaUrl: optionalUrlSchema,
    variant: z.enum(["dark", "accent", "light"]).optional().default("dark"),
  }),
});

const contactSectionSchema = baseSection.extend({
  type: z.literal("contact"),
  data: z.object({
    showMapNote: z.boolean().optional().default(false),
    showDetails: z.boolean().optional().default(true),
    submitLabel: z.string().trim().max(60).optional().default("Send enquiry"),
  }),
});

export const pageSectionSchema = z.discriminatedUnion("type", [
  heroSectionSchema,
  textImageSectionSchema,
  gallerySectionSchema,
  featuresSectionSchema,
  servicesSectionSchema,
  productsSectionSchema,
  pricingSectionSchema,
  whatWeDoSectionSchema,
  processSectionSchema,
  testimonialsSectionSchema,
  faqSectionSchema,
  ctaSectionSchema,
  contactSectionSchema,
]);

export const pageSchema = z.object({
  title: z.string().trim().min(2, "Page title is required").max(160),
  slug: z.string().trim().min(1, "Slug is required").max(160),
  summary: z.string().trim().max(500).optional().default(""),
  status: z.enum(["draft", "published"]).default("draft"),
  isSystem: z.boolean().optional().default(false),
  showInNav: z.boolean().optional().default(false),
  navOrder: z.number().int().min(0).optional().default(0),
  sections: z.array(pageSectionSchema).max(40).default([]),
  seo: seoMetaSchema,
});

export const updatePageSchema = pageSchema.partial();
