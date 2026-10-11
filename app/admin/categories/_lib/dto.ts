import { createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import { category } from "@/database/schemas";

export const categorySelectSchema = createSelectSchema(category);

export const categoryItemDtoSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().nullable(),
  parentCategoryId: z.string().uuid().nullable(),
  parentName: z.string().nullable(),
  level: z.number().int().min(0),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  productCount: z.number().int().min(0),
  createdAt: z.date(),
});

export const categoryOptionDtoSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  level: z.number().int().min(0),
});

export type CategoryItemDTO = z.infer<typeof categoryItemDtoSchema>;
export type CategoryOptionDTO = z.infer<typeof categoryOptionDtoSchema>;

export function serializeCategoryItems(data: unknown[]): CategoryItemDTO[] {
  return data.map((item) => categoryItemDtoSchema.parse(item));
}

export function serializeCategoryOptions(data: unknown[]): CategoryOptionDTO[] {
  return data.map((item) => categoryOptionDtoSchema.parse(item));
}
