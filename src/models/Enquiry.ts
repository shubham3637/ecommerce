import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { EnquiryStatus } from "@/types";

export interface IEnquiry extends Document {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  source: string;
  referenceId: string;
  status: EnquiryStatus;
  internalNotes: string;
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "", trim: true, maxlength: 30 },
    subject: { type: String, required: true, trim: true, maxlength: 180 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    source: { type: String, default: "website", trim: true },
    referenceId: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["new", "in_progress", "resolved", "closed"],
      default: "new",
      index: true,
    },
    internalNotes: { type: String, default: "", maxlength: 2000 },
  },
  { timestamps: true }
);

EnquirySchema.index({ status: 1, createdAt: -1 });
EnquirySchema.index({ email: 1 });

const Enquiry: Model<IEnquiry> =
  mongoose.models.Enquiry || mongoose.model<IEnquiry>("Enquiry", EnquirySchema);

export default Enquiry;
