export type AdminRole = "super_admin" | "admin" | "editor" | "viewer";

export type UserRole = "customer" | "subscriber" | "member";

export type PublishStatus = "draft" | "published";

export type EnquiryStatus = "new" | "in_progress" | "resolved" | "closed";

export type CategoryType = "product" | "blog" | "service";

export type SectionType =
  | "hero"
  | "text_image"
  | "gallery"
  | "features"
  | "services"
  | "products"
  | "pricing"
  | "what_we_do"
  | "process"
  | "testimonials"
  | "faq"
  | "cta"
  | "contact";

export interface SeoMeta {
  title?: string;
  description?: string;
  keywords?: string[];
  ogImage?: string;
  ogTitle?: string;
  ogDescription?: string;
  canonicalUrl?: string;
  robotsIndex?: boolean;
  robotsFollow?: boolean;
}

export interface SearchVerification {
  google?: string;
  bing?: string;
  yandex?: string;
  googleAnalyticsId?: string;
  googleTagManagerId?: string;
  twitterHandle?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface SessionPayload {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  avatar?: string;
  exp?: number;
  iat?: number;
}

export interface PageSectionBase {
  id: string;
  type: SectionType;
  order: number;
  enabled: boolean;
  heading?: string;
  subheading?: string;
}

export interface HeroSectionData extends PageSectionBase {
  type: "hero";
  data: {
    badge?: string;
    primaryCtaText?: string;
    primaryCtaUrl?: string;
    secondaryCtaText?: string;
    secondaryCtaUrl?: string;
    image?: string;
    imageAlt?: string;
    alignment?: "left" | "center";
  };
}

export interface TextImageSectionData extends PageSectionBase {
  type: "text_image";
  data: {
    body: string;
    image?: string;
    imageAlt?: string;
    imagePosition?: "left" | "right";
    ctaText?: string;
    ctaUrl?: string;
    highlights?: string[];
  };
}

export interface GallerySectionData extends PageSectionBase {
  type: "gallery";
  data: {
    images: { url: string; alt: string; caption?: string }[];
    columns?: 2 | 3 | 4;
  };
}

export interface FeaturesSectionData extends PageSectionBase {
  type: "features";
  data: {
    items: {
      icon?: string;
      title: string;
      description: string;
    }[];
  };
}

export interface ServicesSectionData extends PageSectionBase {
  type: "services";
  data: {
    limit?: number;
    showCta?: boolean;
    ctaText?: string;
    ctaUrl?: string;
  };
}

export interface ProductsSectionData extends PageSectionBase {
  type: "products";
  data: {
    limit?: number;
    featuredOnly?: boolean;
    categorySlug?: string;
    showCta?: boolean;
    ctaText?: string;
    ctaUrl?: string;
  };
}

export interface PricingTier {
  label: string;
  price: number;
  unit?: string;
  badge?: string;
  popular?: boolean;
  description?: string;
  highlights?: string[];
  depthPercent?: number;
}

export interface PricingSectionData extends PageSectionBase {
  type: "pricing";
  data: {
    materialLabel?: string;
    noteTitle?: string;
    noteDescription?: string;
    whatsappButtonLabel?: string;
    showEstimator?: boolean;
    currency?: string;
    tiers: PricingTier[];
  };
}

export interface WhatWeDoCategory {
  icon?: string;
  title: string;
  subtitle?: string;
  description: string;
  bullets?: string[];
  ctaText?: string;
  ctaUrl?: string;
}

export interface WhatWeDoStep {
  title: string;
  description: string;
}

export interface WhatWeDoSectionData extends PageSectionBase {
  type: "what_we_do";
  data: {
    introParagraphs?: string[];
    categories: WhatWeDoCategory[];
    processTitle?: string;
    processSubtitle?: string;
    steps?: WhatWeDoStep[];
    audienceTitle?: string;
    audiences?: string[];
    noteHeading?: string;
    noteBody?: string;
    ctaText?: string;
    ctaUrl?: string;
    showWhatsAppButton?: boolean;
    whatsappButtonLabel?: string;
  };
}

export interface ProcessSectionData extends PageSectionBase {
  type: "process";
  data: {
    steps: WhatWeDoStep[];
    audienceTitle?: string;
    audiences?: string[];
    noteHeading?: string;
    noteBody?: string;
    ctaText?: string;
    ctaUrl?: string;
    showWhatsAppButton?: boolean;
    whatsappButtonLabel?: string;
  };
}

export interface TestimonialsSectionData extends PageSectionBase {
  type: "testimonials";
  data: {
    limit?: number;
    featuredOnly?: boolean;
  };
}

export interface FaqSectionData extends PageSectionBase {
  type: "faq";
  data: {
    items: { question: string; answer: string }[];
  };
}

export interface CtaSectionData extends PageSectionBase {
  type: "cta";
  data: {
    primaryCtaText: string;
    primaryCtaUrl: string;
    secondaryCtaText?: string;
    secondaryCtaUrl?: string;
    variant?: "dark" | "accent" | "light";
  };
}

export interface ContactSectionData extends PageSectionBase {
  type: "contact";
  data: {
    showMapNote?: boolean;
    showDetails?: boolean;
    submitLabel?: string;
  };
}

export type PageSection =
  | HeroSectionData
  | TextImageSectionData
  | GallerySectionData
  | FeaturesSectionData
  | ServicesSectionData
  | ProductsSectionData
  | PricingSectionData
  | WhatWeDoSectionData
  | ProcessSectionData
  | TestimonialsSectionData
  | FaqSectionData
  | CtaSectionData
  | ContactSectionData;

export interface NavLinkItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  linkedin?: string;
  youtube?: string;
  github?: string;
}

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  foreground: string;
}

export interface SiteFeatures {
  showServices: boolean;
  showBlogs: boolean;
  showFloatingInstagram: boolean;
  showFloatingCall: boolean;
}

export interface WhatsAppSettings {
  enabled: boolean;
  phoneNumber: string;
  buttonLabel: string;
  defaultMessage: string;
  productMessageTemplate: string;
  showFloatingButton: boolean;
}

export interface WebsiteSettingsDTO {
  _id?: string;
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
}

export interface AdminNavItem {
  label: string;
  href: string;
  icon: string;
  roles?: AdminRole[];
}
