import { connectDB } from "@/lib/mongodb";
import Banner from "@/models/Banner";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import Page from "@/models/Page";
import Product from "@/models/Product";
import Service from "@/models/Service";
import Testimonial from "@/models/Testimonial";
import type { PageSection, SeoMeta } from "@/types";
import { escapeRegex } from "@/lib/utils/format";

export interface PublicBanner {
  _id: string;
  heading: string;
  subheading: string;
  description: string;
  desktopImage: string;
  mobileImage: string;
  ctaText: string;
  ctaUrl: string;
  secondaryCtaText: string;
  secondaryCtaUrl: string;
  displayOrder: number;
}

export interface PublicCategory {
  _id: string;
  name: string;
  slug: string;
  type: "product" | "blog" | "service";
  description: string;
  image: string;
}

export interface PublicProductVariant {
  label: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sku: string;
}

export interface PublicProduct {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  stock: number;
  category: { _id: string; name: string; slug: string } | null;
  images: { url: string; alt: string }[];
  specifications: { label: string; value: string }[];
  variants?: PublicProductVariant[];
  featured: boolean;
  whatsappMessage?: string;
  seo: SeoMeta;
  createdAt: string;
}

export interface PublicService {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  icon: string;
  image: string;
  features: string[];
  priceLabel: string;
  displayOrder: number;
  seo: SeoMeta;
}

export interface PublicBlog {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  featuredImageAlt: string;
  category: { _id: string; name: string; slug: string } | null;
  tags: string[];
  authorName: string;
  publishedAt: string | null;
  createdAt: string;
  seo: SeoMeta;
}

export interface PublicTestimonial {
  _id: string;
  customerName: string;
  designation: string;
  company: string;
  avatar: string;
  images?: { url: string; alt?: string }[];
  rating: number;
  review: string;
  featured: boolean;
}

export interface PublicPage {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  sections: PageSection[];
  seo: SeoMeta;
  showInNav: boolean;
  navOrder: number;
}

function serialize<T>(data: unknown): T {
  return JSON.parse(JSON.stringify(data)) as T;
}

export async function getActiveBanners(): Promise<PublicBanner[]> {
  try {
    await connectDB();
    const rows = await Banner.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    return serialize<PublicBanner[]>(rows);
  } catch {
    return [];
  }
}

export async function getPublishedPageBySlug(
  slug: string
): Promise<PublicPage | null> {
  try {
    await connectDB();
    const doc = await Page.findOne({
      slug: slug.toLowerCase(),
      status: "published",
    }).lean();
    return doc ? serialize<PublicPage>(doc) : null;
  } catch {
    return null;
  }
}

export async function getAllPublishedPages(): Promise<PublicPage[]> {
  try {
    await connectDB();
    const docs = await Page.find({ status: "published" })
      .sort({ navOrder: 1, title: 1 })
      .lean();
    return serialize<PublicPage[]>(docs);
  } catch {
    return [];
  }
}

export async function getPublishedProducts(opts?: {
  limit?: number;
  page?: number;
  featuredOnly?: boolean;
  categorySlug?: string;
  search?: string;
  sort?: string;
}): Promise<{ items: PublicProduct[]; total: number }> {
  try {
    await connectDB();
    const limit = opts?.limit ?? 12;
    const page = Math.max(1, opts?.page ?? 1);
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = { status: "published" };
    if (opts?.featuredOnly) filter.featured = true;
    if (opts?.categorySlug && opts.categorySlug !== "all") {
      const cat = await Category.findOne({
        slug: opts.categorySlug.toLowerCase(),
        isActive: true,
      })
        .select("_id")
        .lean();
      if (!cat) return { items: [], total: 0 };
      filter.category = cat._id;
    }
    if (opts?.search) {
      const rx = new RegExp(escapeRegex(opts.search.trim()), "i");
      filter.$or = [{ name: rx }, { shortDescription: rx }, { sku: rx }];
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      newest: { createdAt: -1 },
      "price-asc": { price: 1 },
      "price-desc": { price: -1 },
      "name-asc": { name: 1 },
    };
    const sortObj = sortMap[opts?.sort || "newest"] || { createdAt: -1 };

    const [rows, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return { items: serialize<PublicProduct[]>(rows), total };
  } catch {
    return { items: [], total: 0 };
  }
}

export async function getPublishedProductBySlug(
  slug: string
): Promise<PublicProduct | null> {
  try {
    await connectDB();
    const row = await Product.findOne({
      slug: slug.toLowerCase(),
      status: "published",
    })
      .populate("category", "name slug")
      .lean();
    return row ? serialize<PublicProduct>(row) : null;
  } catch {
    return null;
  }
}

export async function getActiveCategories(
  type?: "product" | "blog" | "service"
): Promise<PublicCategory[]> {
  try {
    await connectDB();
    const filter: Record<string, unknown> = { isActive: true };
    if (type) filter.type = type;
    const rows = await Category.find(filter)
      .sort({ displayOrder: 1, name: 1 })
      .lean();
    return serialize<PublicCategory[]>(rows);
  } catch {
    return [];
  }
}

export async function getActiveServices(limit?: number): Promise<PublicService[]> {
  try {
    await connectDB();
    let q = Service.find({ isActive: true }).sort({
      displayOrder: 1,
      createdAt: -1,
    });
    if (limit) q = q.limit(limit);
    const rows = await q.lean();
    return serialize<PublicService[]>(rows);
  } catch {
    return [];
  }
}

export async function getActiveServiceBySlug(
  slug: string
): Promise<PublicService | null> {
  try {
    await connectDB();
    const row = await Service.findOne({
      slug: slug.toLowerCase(),
      isActive: true,
    }).lean();
    return row ? serialize<PublicService>(row) : null;
  } catch {
    return null;
  }
}

export async function getPublishedBlogs(opts?: {
  limit?: number;
  page?: number;
  categorySlug?: string;
  tag?: string;
  search?: string;
}): Promise<{ items: PublicBlog[]; total: number }> {
  try {
    await connectDB();
    const limit = opts?.limit ?? 9;
    const page = Math.max(1, opts?.page ?? 1);
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = { status: "published" };
    if (opts?.tag) filter.tags = opts.tag;
    if (opts?.categorySlug && opts.categorySlug !== "all") {
      const cat = await Category.findOne({
        slug: opts.categorySlug.toLowerCase(),
        isActive: true,
      })
        .select("_id")
        .lean();
      if (!cat) return { items: [], total: 0 };
      filter.category = cat._id;
    }
    if (opts?.search) {
      const rx = new RegExp(escapeRegex(opts.search.trim()), "i");
      filter.$or = [{ title: rx }, { excerpt: rx }, { tags: rx }];
    }

    const [rows, total] = await Promise.all([
      Blog.find(filter)
        .populate("category", "name slug")
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Blog.countDocuments(filter),
    ]);

    return { items: serialize<PublicBlog[]>(rows), total };
  } catch {
    return { items: [], total: 0 };
  }
}

export async function getPublishedBlogBySlug(
  slug: string
): Promise<PublicBlog | null> {
  try {
    await connectDB();
    const row = await Blog.findOne({
      slug: slug.toLowerCase(),
      status: "published",
    })
      .populate("category", "name slug")
      .lean();
    return row ? serialize<PublicBlog>(row) : null;
  } catch {
    return null;
  }
}

export async function getActiveTestimonials(opts?: {
  limit?: number;
  featuredOnly?: boolean;
}): Promise<PublicTestimonial[]> {
  try {
    await connectDB();
    const filter: Record<string, unknown> = { isActive: true };
    if (opts?.featuredOnly) filter.featured = true;
    let q = Testimonial.find(filter).sort({
      featured: -1,
      displayOrder: 1,
      createdAt: -1,
    });
    if (opts?.limit) q = q.limit(opts.limit);
    const rows = await q.lean();
    return serialize<PublicTestimonial[]>(rows);
  } catch {
    return [];
  }
}
