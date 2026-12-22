import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ITestimonialImage {
  url: string;
  alt: string;
}

export interface ITestimonial extends Document {
  customerName: string;
  designation: string;
  company: string;
  avatar: string;
  images: ITestimonialImage[];
  rating: number;
  review: string;
  featured: boolean;
  isActive: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    customerName: { type: String, required: true, trim: true, maxlength: 120 },
    designation: { type: String, default: "", trim: true, maxlength: 120 },
    company: { type: String, default: "", trim: true, maxlength: 120 },
    avatar: { type: String, default: "" },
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
    rating: { type: Number, required: true, min: 1, max: 5, default: 5 },
    review: { type: String, required: true, trim: true, maxlength: 1500 },
    featured: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

TestimonialSchema.index({ isActive: 1, featured: -1, displayOrder: 1 });

const Testimonial: Model<ITestimonial> =
  mongoose.models.Testimonial ||
  mongoose.model<ITestimonial>("Testimonial", TestimonialSchema);

export default Testimonial;
