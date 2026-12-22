import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  phone: z.string().trim().max(30).optional().default(""),
  role: z.enum(["customer", "subscriber", "member"]).default("customer"),
  status: z.enum(["active", "inactive"]).default("active"),
  notes: z.string().trim().max(500).optional().default(""),
});

export const updateUserSchema = createUserSchema.partial();

export const createAdminSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  role: z.enum(["super_admin", "admin", "editor", "viewer"]).default("editor"),
  status: z.enum(["active", "inactive"]).default("active"),
  avatar: z.string().trim().optional().default(""),
});

export const updateAdminSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().toLowerCase().optional(),
  password: z.string().min(8).max(128).optional().or(z.literal("")),
  role: z.enum(["super_admin", "admin", "editor", "viewer"]).optional(),
  status: z.enum(["active", "inactive"]).optional(),
  avatar: z.string().trim().optional(),
});
