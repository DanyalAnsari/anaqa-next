import { z } from "zod";
import { createSelectSchema } from "drizzle-zod";
import { product, collection, category } from "@/database/schemas";

// Base schemas via drizzle-zod
export const productBaseSchema = createSelectSchema(product);
export const collectionBaseSchema = createSelectSchema(collection);
export const categoryBaseSchema = createSelectSchema(category);

// Serialized Store Product DTO (cards, grids, feeds)
export const storeProductDtoSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  slug: z.string().min(1),
  price: z.coerce.number(),
  comparePrice: z.coerce.number().nullable().default(null),
  averageRating: z.coerce.number().default(0),
  reviewCount: z.coerce.number().int().default(0),
  totalStock: z.coerce.number().int().default(0),
  image: z.object({
    filePath: z.string(),
    altText: z.string().optional().default(""),
  }),
});

export type StoreProductDTO = z.infer<typeof storeProductDtoSchema>;

// Serialized Store Collection DTO
export const storeCollectionDtoSchema = collectionBaseSchema.pick({
  id: true,
  name: true,
  slug: true,
  description: true,
  imageFilePath: true,
  isActive: true,
});

export type StoreCollectionDTO = z.infer<typeof storeCollectionDtoSchema>;

export const storeCategoryDtoSchema = categoryBaseSchema
  .pick({
    id: true,
    name: true,
    slug: true,
    description: true,
    isActive: true,
    sortOrder: true,
  })
  .extend({
    imageFilePath: z.string().nullable().optional().default(null),
    productCount: z.coerce.number().int().optional().default(0),
  });

export type StoreCategoryDTO = z.infer<typeof storeCategoryDtoSchema>;

// Serialization helpers
export function serializeStoreProduct(data: unknown): StoreProductDTO {
  return storeProductDtoSchema.parse(data);
}

export function serializeStoreProducts(data: unknown[]): StoreProductDTO[] {
  return data.map(serializeStoreProduct);
}

export function serializeStoreCollection(data: unknown): StoreCollectionDTO {
  return storeCollectionDtoSchema.parse(data);
}

export function serializeStoreCollections(data: unknown[]): StoreCollectionDTO[] {
  return data.map(serializeStoreCollection);
}

export function serializeStoreCategory(data: unknown): StoreCategoryDTO {
  return storeCategoryDtoSchema.parse(data);
}

export function serializeStoreCategories(data: unknown[]): StoreCategoryDTO[] {
  return data.map(serializeStoreCategory);
}
