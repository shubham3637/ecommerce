import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IMedia extends Document {
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  provider: "local" | "cloudinary" | "s3";
  publicId: string;
  alt: string;
  folder: string;
  uploadedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema = new Schema<IMedia>(
  {
    filename: { type: String, required: true, unique: true },
    originalName: { type: String, required: true },
    url: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true, min: 0 },
    provider: {
      type: String,
      enum: ["local", "cloudinary", "s3"],
      default: "local",
    },
    publicId: { type: String, default: "" },
    alt: { type: String, default: "", trim: true, maxlength: 240 },
    folder: { type: String, default: "general", trim: true, index: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
  },
  { timestamps: true }
);

const Media: Model<IMedia> =
  mongoose.models.Media || mongoose.model<IMedia>("Media", MediaSchema);

export default Media;
