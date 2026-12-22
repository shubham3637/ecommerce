import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IBanner extends Document {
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
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BannerSchema = new Schema<IBanner>(
  {
    heading: { type: String, required: true, trim: true, maxlength: 160 },
    subheading: { type: String, default: "", trim: true, maxlength: 120 },
    description: { type: String, default: "", trim: true, maxlength: 500 },
    desktopImage: { type: String, required: true, trim: true },
    mobileImage: { type: String, default: "", trim: true },
    ctaText: { type: String, default: "", trim: true, maxlength: 60 },
    ctaUrl: { type: String, default: "", trim: true },
    secondaryCtaText: { type: String, default: "", trim: true, maxlength: 60 },
    secondaryCtaUrl: { type: String, default: "", trim: true },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

BannerSchema.index({ isActive: 1, displayOrder: 1 });

const Banner: Model<IBanner> =
  mongoose.models.Banner || mongoose.model<IBanner>("Banner", BannerSchema);

export default Banner;
