import { z } from "zod";
import { createSelectSchema } from "drizzle-zod";
import { product, wishlist } from "@/database/schemas";

// Base schemas generated via drizzle-zod
export const wishlistBaseSchema = createSelectSchema(wishlist);
export const productBaseSchema = createSelectSchema(product);

// Serialized Product Schema for Wishlist
export const wishlistProductDtoSchema = productBaseSchema
  .pick({
    id: true,
    name: true,
    slug: true,
    isActive: true,
    totalStock: true,
    reviewCount: true,
  })
  .extend({
    price: z.coerce.number(),
    comparePrice: z.coerce.number().nullable(),
    averageRating: z.coerce.number(),
    image: z
      .object({
        filePath: z.string(),
        altText: z.string().nullable(),
      })
      .nullable(),
  });

// Serialized Wishlist Item Schema
export const wishlistItemDtoSchema = wishlistBaseSchema
  .pick({
    productId: true,
    createdAt: true,
  })
  .extend({
    product: wishlistProductDtoSchema,
  });

export type WishlistProductDTO = z.infer<typeof wishlistProductDtoSchema>;
export type WishlistItemDTO = z.infer<typeof wishlistItemDtoSchema>;

export function serializeWishlistItem(item: unknown): WishlistItemDTO {
  return wishlistItemDtoSchema.parse(item);
}

export function serializeWishlistItems(items: unknown[]): WishlistItemDTO[] {
  return items.map(serializeWishlistItem);
}
