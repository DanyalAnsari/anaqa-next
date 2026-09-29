import "server-only";

import { db } from "@/database";
import { serializeWaitlistItems, type WaitlistItemDTO } from "./dto";

export async function getUserWaitlist(
  userId: string,
): Promise<WaitlistItemDTO[]> {
  const items = await db.query.waitlist.findMany({
    where: (waitlist, { eq }) => eq(waitlist.userId, userId),
    orderBy: (waitlist, { asc }) => [asc(waitlist.createdAt)],
    with: {
      product: {
        columns: {
          id: true,
          name: true,
          slug: true,
          price: true,
          isActive: true,
        },
        with: {
          variants: {
            columns: {
              size: true,
              stock: true,
              isPrimary: true,
              variantImages: true,
            },
          },
        },
      },
    },
  });

  return serializeWaitlistItems(
    items.map((item) => {
      const matchingVariant = item.product.variants.find(
        (v) => v.size === item.variantSize,
      );
      const currentStock = matchingVariant?.stock ?? 0;
      const isBackInStock = currentStock > 0;

      const primaryVariant =
        item.product.variants.find((v) => v.isPrimary) ??
        item.product.variants[0];
      const primaryImage =
        primaryVariant?.variantImages.find((img) => img.primary) ??
        primaryVariant?.variantImages[0];

      return {
        id: item.id,
        email: item.email,
        productId: item.productId,
        variantSize: item.variantSize,
        notified: item.notified,
        notifiedAt: item.notifiedAt,
        createdAt: item.createdAt,
        productName: item.product.name,
        productSlug: item.product.slug,
        productPrice: item.product.price,
        productIsActive: item.product.isActive,
        imageUrl: primaryImage?.image_path ?? null,
        imageAlt: item.product.name,
        currentStock,
        isBackInStock,
      };
    }),
  );
}
