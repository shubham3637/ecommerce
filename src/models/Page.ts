import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { PageSection, PublishStatus, SeoMeta } from "@/types";

export interface IPage extends Document {
  title: string;
  slug: string;
  summary: string;
  status: PublishStatus;
  isSystem: boolean;
  showInNav: boolean;
  navOrder: number;
  sections: PageSection[];
  seo: SeoMeta;
  createdAt: Date;
  updatedAt: Date;
}

const SeoSchema = new Schema<SeoMeta>(
  {
    title: { type: String, default: "" },
    description: { type: String, default: "" },
    keywords: { type: [String], default: [] },
    ogImage: { type: String, default: "" },
    ogTitle: { type: String, default: "" },
    ogDescription: { type: String, default: "" },
    canonicalUrl: { type: String, default: "" },
    robotsIndex: { type: Boolean, default: true },
    robotsFollow: { type: Boolean, default: true },
  },
  { _id: false }
);

const PageSectionSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "hero",
        "text_image",
        "gallery",
        "features",
        "services",
        "products",
        "pricing",
        "what_we_do",
        "process",
        "testimonials",
        "faq",
        "cta",
        "contact",
      ],
      required: true,
    },
    order: { type: Number, default: 0 },
    enabled: { type: Boolean, default: true },
    heading: { type: String, default: "" },
    subheading: { type: String, default: "" },
    data: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const PageSchema = new Schema<IPage>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    summary: { type: String, default: "", maxlength: 500 },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
    isSystem: { type: Boolean, default: false },
    showInNav: { type: Boolean, default: false, index: true },
    navOrder: { type: Number, default: 0 },
    sections: { type: [PageSectionSchema], default: [] },
    seo: { type: SeoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

PageSchema.index({ status: 1, showInNav: 1, navOrder: 1 });

const Page: Model<IPage> =
  mongoose.models.Page || mongoose.model<IPage>("Page", PageSchema);

export default Page;
