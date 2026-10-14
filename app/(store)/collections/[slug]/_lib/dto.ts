import { z } from "zod";
import { createSelectSchema } from "drizzle-zod";
import { collection } from "@/database/schemas";
import { storeProductDtoSchema } from "@/app/(store)/_lib/dto";

export const collectionBaseSchema = createSelectSchema(collection);

export const collectionDetailDtoSchema = collectionBaseSchema
  .pick({
    id: true,
    name: true,
    slug: true,
    description: true,
    imageFilePath: true,
    isActive: true,
  })
  .extend({
    products: z.array(storeProductDtoSchema),
  });

export type CollectionDetailDTO = z.infer<typeof collectionDetailDtoSchema>;

export function serializeCollectionDetail(data: unknown): CollectionDetailDTO {
  return collectionDetailDtoSchema.parse(data);
}
