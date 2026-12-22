import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { SeoMeta } from "@/types";

export interface IService extends Document {
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  icon: string;
  image: string;
  features: string[];
  priceLabel: string;
  displayOrder: number;
  isActive: boolean;
  seo: SeoMeta;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: { type: String, default: "", trim: true, maxlength: 320 },
    description: { type: String, default: "" },
    icon: { type: String, default: "Briefcase" },
    image: { type: String, default: "" },
    features: { type: [String], default: [] },
    priceLabel: { type: String, default: "", trim: true },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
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

ServiceSchema.index({ isActive: 1, displayOrder: 1 });

const Service: Model<IService> =
  mongoose.models.Service || mongoose.model<IService>("Service", ServiceSchema);

export default Service;
