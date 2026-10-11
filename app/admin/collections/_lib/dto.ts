import { createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import { collection } from "@/database/schemas";

export const collectionSelectSchema = createSelectSchema(collection);

export const collectionItemDtoSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().nullable(),
  imageFilePath: z.string().min(1),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  productCount: z.number().int().min(0),
  createdAt: z.date(),
});

export type CollectionItemDTO = z.infer<typeof collectionItemDtoSchema>;

export function serializeCollectionItems(data: unknown[]): CollectionItemDTO[] {
  return data.map((item) => collectionItemDtoSchema.parse(item));
}
