import "server-only";

import { db } from "@/database";
import { serializeWishlistItems, type WishlistItemDTO } from "./dto";

export async function getUserWishlist(
  userId: string,
): Promise<WishlistItemDTO[]> {
  const items = await db.query.wishlist.findMany({
    where: (wishlist, { eq }) => eq(wishlist.userId, userId),
    orderBy: (wishlist, { asc }) => [asc(wishlist.createdAt)],
    with: {
      product: {
        columns: {
          id: true,
          name: true,
          slug: true,
          price: true,
          comparePrice: true,
          isActive: true,
          totalStock: true,
          averageRating: true,
          reviewCount: true,
        },
        with: {
          variants: {
            where: (variant, { eq }) => eq(variant.isPrimary, true),
            columns: {
              variantImages: true,
            },
            limit: 1,
          },
        },
      },
    },
  });

  return serializeWishlistItems(
    items.map((item) => {
      const primaryVariant = item.product.variants[0];
      const primaryImage =
        primaryVariant?.variantImages.find((img) => img.primary) ??
        primaryVariant?.variantImages[0];

      return {
        productId: item.productId,
        createdAt: item.createdAt,
        product: {
          id: item.product.id,
          name: item.product.name,
          slug: item.product.slug,
          price: item.product.price,
          comparePrice: item.product.comparePrice,
          isActive: item.product.isActive,
          totalStock: item.product.totalStock,
          averageRating: item.product.averageRating,
          reviewCount: item.product.reviewCount,
          image: primaryImage?.image_path
            ? {
                filePath: primaryImage.image_path,
                altText: null,
              }
            : null,
        },
      };
    }),
  );
}
