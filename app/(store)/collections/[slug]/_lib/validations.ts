import { z } from "zod";

export const collectionSlugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required")
  .max(100);

export type CollectionSlug = z.infer<typeof collectionSlugSchema>;
