import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { collection } from "@/database/schemas";

export const collectionMutationSchema = createInsertSchema(collection, {
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  slug: z.string().trim().min(2, "Slug must be at least 2 characters").optional(),
  description: z.string().trim().max(2_000).optional(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
}).pick({
  name: true,
  slug: true,
  description: true,
  isActive: true,
  isFeatured: true,
});

export type CollectionInput = z.infer<typeof collectionMutationSchema>;
