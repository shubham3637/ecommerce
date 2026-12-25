import type { AdminNavItem, AdminRole, SectionType } from "@/types";

export const AUTH_COOKIE_NAME = "admin_session";
export const CSRF_COOKIE_NAME = "csrf_token";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export const DEFAULT_PAGE_LIMIT = 12;
export const MAX_PAGE_LIMIT = 100;

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon",
] as const;

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ROLE_HIERARCHY: Record<AdminRole, number> = {
  viewer: 1,
  editor: 2,
  admin: 3,
  super_admin: 4,
};

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "LayoutDashboard" },
  { label: "Pages", href: "/admin/pages", icon: "FileText" },
  { label: "Banners", href: "/admin/banners", icon: "Image" },
  { label: "Products", href: "/admin/products", icon: "Package" },
  { label: "Categories", href: "/admin/categories", icon: "Tags" },
  { label: "Services", href: "/admin/services", icon: "Briefcase" },
  { label: "Blogs", href: "/admin/blogs", icon: "BookOpen" },
  { label: "Testimonials", href: "/admin/testimonials", icon: "Quote" },
  { label: "Enquiries", href: "/admin/enquiries", icon: "Inbox" },
  { label: "Media Library", href: "/admin/media", icon: "FolderOpen" },
  {
    label: "Users",
    href: "/admin/users",
    icon: "Users",
    roles: ["super_admin", "admin"],
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: "Settings",
    roles: ["super_admin", "admin"],
  },
];

export const SECTION_TYPE_META: Record<
  SectionType,
  { label: string; description: string }
> = {
  hero: {
    label: "Hero Section",
    description: "Large headline, subheading, image, and dual CTAs.",
  },
  text_image: {
    label: "Text & Image",
    description: "Editorial split block with copy, bullet highlights, and media.",
  },
  gallery: {
    label: "Image Gallery",
    description: "Responsive multi-column showcase grid with captions.",
  },
  features: {
    label: "Features Grid",
    description: "Structured cards highlighting capabilities or benefits.",
  },
  services: {
    label: "Services Showcase",
    description: "Live active services pulled dynamically from MongoDB.",
  },
  products: {
    label: "Products Showcase",
    description: "Live published products pulled dynamically from MongoDB.",
  },
  pricing: {
    label: "Custom Pricing / Rate Card",
    description: "Interactive per-sq.ft. rate cards, estimator, and WhatsApp quote.",
  },
  what_we_do: {
    label: "What We Do (Detailed Guide)",
    description: "In-depth easy-language overview of work and categories.",
  },
  process: {
    label: "How Ordering Works (Steps)",
    description: "Step-by-step process cards, audience tags, and WhatsApp CTA.",
  },
  testimonials: {
    label: "Customer Reviews",
    description: "Customer stories, photos, and ratings pulled from MongoDB.",
  },
  faq: {
    label: "FAQ Accordion",
    description: "Expandable frequently asked questions and answers.",
  },
  cta: {
    label: "Call to Action",
    description: "High-impact conversion banner with action buttons.",
  },
  contact: {
    label: "Contact & Enquiry Form",
    description: "Contact details paired with a live MongoDB enquiry form.",
  },
};

export const LUCIDE_ICON_OPTIONS = [
  "Sparkles",
  "ShieldCheck",
  "Zap",
  "Layers",
  "Globe",
  "Compass",
  "Award",
  "TrendingUp",
  "Clock",
  "HeartHandshake",
  "CheckCircle2",
  "Cpu",
  "Palette",
  "Truck",
  "Headphones",
  "Lock",
] as const;

export const ENQUIRY_STATUS_LABELS = {
  new: "New",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
} as const;

export const PUBLIC_CACHE_REVALIDATE = 60;

export const DEFAULT_CURRENCY =
  process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || "INR";
export const DEFAULT_LOCALE =
  process.env.NEXT_PUBLIC_DEFAULT_LOCALE || "en-IN";
