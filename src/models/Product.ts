import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { PublishStatus, SeoMeta } from "@/types";

export interface IProductImage {
  url: string;
  alt: string;
}

export interface IProductSpec {
  label: string;
  value: string;
}

export interface IProductVariant {
  label: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sku: string;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  stock: number;
  category?: Types.ObjectId | null;
  images: IProductImage[];
  specifications: IProductSpec[];
  variants: IProductVariant[];
  featured: boolean;
  whatsappMessage: string;
  status: PublishStatus;
  seo: SeoMeta;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    sku: { type: String, default: "", trim: true, maxlength: 64 },
    shortDescription: { type: String, default: "", trim: true, maxlength: 320 },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: null, min: 0 },
    currency: { type: String, default: "INR", uppercase: true, trim: true },
    stock: { type: Number, default: 0, min: 0 },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      index: true,
    },
    images: {
      type: [
        {
          url: { type: String, required: true },
          alt: { type: String, default: "" },
          _id: false,
        },
      ],
      default: [],
    },
    specifications: {
      type: [
        {
          label: { type: String, required: true },
          value: { type: String, required: true },
          _id: false,
        },
      ],
      default: [],
    },
    variants: {
      type: [
        {
          label: { type: String, required: true, trim: true, maxlength: 80 },
          price: { type: Number, required: true, min: 0 },
          compareAtPrice: { type: Number, default: null, min: 0 },
          stock: { type: Number, default: 0, min: 0 },
          sku: { type: String, default: "", trim: true, maxlength: 64 },
          _id: false,
        },
      ],
      default: [],
    },
    featured: { type: Boolean, default: false, index: true },
    whatsappMessage: { type: String, default: "", maxlength: 1000 },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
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

ProductSchema.index({ status: 1, featured: 1, createdAt: -1 });
ProductSchema.index({ name: "text", shortDescription: "text" });

const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

export default Product;
