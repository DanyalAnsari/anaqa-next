import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { category } from "@/database/schemas";
import { uuidSchema } from "@/lib/validations/common";

export const categoryMutationSchema = createInsertSchema(category, {
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  slug: z.string().trim().min(2, "Slug must be at least 2 characters").optional(),
  description: z.string().trim().max(2_000).optional(),
  parentCategoryId: uuidSchema.nullable().optional(),
  level: z.coerce.number().int().min(0).default(0),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
}).pick({
  name: true,
  slug: true,
  description: true,
  parentCategoryId: true,
  level: true,
  sortOrder: true,
  isActive: true,
});

export type CategoryInput = z.input<typeof categoryMutationSchema>;
export type CategoryOutput = z.output<typeof categoryMutationSchema>;
