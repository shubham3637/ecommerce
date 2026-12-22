import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IPageView extends Document {
  path: string;
  visitorHash: string;
  day: string; // YYYY-MM-DD
  createdAt: Date;
}

const PageViewSchema = new Schema<IPageView>(
  {
    path: { type: String, required: true, index: true },
    visitorHash: { type: String, required: true, index: true },
    day: { type: String, required: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

PageViewSchema.index({ day: 1, visitorHash: 1 });
PageViewSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 180 }); // Retain 180 days

const PageView: Model<IPageView> =
  mongoose.models.PageView ||
  mongoose.model<IPageView>("PageView", PageViewSchema);

export default PageView;
