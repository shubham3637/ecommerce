import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { PublishStatus, SeoMeta } from "@/types";

export interface IBlog extends Document {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  featuredImageAlt: string;
  category?: Types.ObjectId | null;
  tags: string[];
  authorName: string;
  authorId?: Types.ObjectId | null;
  status: PublishStatus;
  publishedAt?: Date | null;
  seo: SeoMeta;
  createdAt: Date;
  updatedAt: Date;
}

const BlogSchema = new Schema<IBlog>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    excerpt: { type: String, default: "", trim: true, maxlength: 500 },
    content: { type: String, required: true },
    featuredImage: { type: String, default: "" },
    featuredImageAlt: { type: String, default: "" },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      index: true,
    },
    tags: { type: [String], default: [], index: true },
    authorName: { type: String, default: "", trim: true },
    authorId: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
    publishedAt: { type: Date, default: null, index: true },
    seo: {
      type: {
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
      _id: false,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

BlogSchema.index({ status: 1, publishedAt: -1 });
BlogSchema.index({ title: "text", excerpt: "text", tags: "text" });

const Blog: Model<IBlog> =
  mongoose.models.Blog || mongoose.model<IBlog>("Blog", BlogSchema);

export default Blog;
