import { z } from "zod";

export const updateMediaSchema = z.object({
  alt: z.string().trim().max(240).optional().default(""),
  folder: z.string().trim().max(64).optional().default("general"),
});
