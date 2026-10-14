import { z } from "zod";
import { storeProductDtoSchema, type StoreProductDTO } from "@/app/(store)/_lib/dto";

export const shopProductDtoSchema = storeProductDtoSchema;
export type ShopProductDTO = StoreProductDTO;

export const shopFilteredResultDtoSchema = z.object({
  products: z.array(shopProductDtoSchema),
  totalCount: z.coerce.number().int().default(0),
  totalPages: z.coerce.number().int().default(1),
  currentPage: z.coerce.number().int().default(1),
  categoryName: z.string().optional(),
});

export type ShopFilteredResultDTO = z.infer<typeof shopFilteredResultDtoSchema>;

export function serializeShopFilteredResult(data: unknown): ShopFilteredResultDTO {
  return shopFilteredResultDtoSchema.parse(data);
}
