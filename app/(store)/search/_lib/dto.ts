import { z } from "zod";
import { storeProductDtoSchema, type StoreProductDTO } from "@/app/(store)/_lib/dto";

export const searchCategoryDtoSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string(),
});

export type SearchCategoryDTO = z.infer<typeof searchCategoryDtoSchema>;

export const searchResultsDtoSchema = z.object({
  query: z.string(),
  results: z.array(storeProductDtoSchema),
  categories: z.array(searchCategoryDtoSchema),
});

export type SearchResultsDTO = z.infer<typeof searchResultsDtoSchema>;

export function serializeSearchProducts(data: unknown[]): StoreProductDTO[] {
  return data.map((item) => storeProductDtoSchema.parse(item));
}

export function serializeSearchCategories(data: unknown[]): SearchCategoryDTO[] {
  return data.map((item) => searchCategoryDtoSchema.parse(item));
}
