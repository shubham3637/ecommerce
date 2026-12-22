import { z } from "zod";

export const createEnquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  phone: z.string().trim().max(30).optional().default(""),
  subject: z.string().trim().min(2, "Please add a subject").max(180),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(3000),
  source: z.string().trim().max(120).optional().default("website"),
  referenceId: z.string().trim().max(64).optional().default(""),
});

export const updateEnquirySchema = z.object({
  status: z.enum(["new", "in_progress", "resolved", "closed"]).optional(),
  internalNotes: z.string().trim().max(2000).optional(),
});
