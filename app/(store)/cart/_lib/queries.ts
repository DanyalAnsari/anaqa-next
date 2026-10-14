import "server-only";

import { cache } from "react";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/database";
import { cart, cartItem, product, productVariant } from "@/database/schemas";
import { getProductsPrimaryImages } from "@/database/data/products";
import {
  serializeCart,
  type CartDTO,
  type CartItemDTO,
} from "./dto";

export const getCartData = cache(async (userId?: string): Promise<CartDTO> => {
  if (!userId) {
    return serializeCart({
      items: [],
      couponCode: null,
      itemCount: 0,
      subtotal: 0,
    });
  }

  const [userCart] = await db
    .select({ id: cart.id, couponCode: cart.couponCode })
    .from(cart)
    .where(eq(cart.userId, userId))
    .limit(1);

  if (!userCart) {
    return serializeCart({
      items: [],
      couponCode: null,
      itemCount: 0,
      subtotal: 0,
    });
  }

  const rows = await db
    .select({
      id: cartItem.id,
      productId: product.id,
      size: cartItem.size,
      quantity: cartItem.quantity,
      price: cartItem.price,
      productName: product.name,
      productSlug: product.slug,
      productIsActive: product.isActive,
      currentStock: productVariant.stock,
      variantImages: productVariant.variantImages,
    })
    .from(cartItem)
    .innerJoin(productVariant, eq(cartItem.productVariantId, productVariant.id))
    .innerJoin(product, eq(productVariant.productId, product.id))
    .where(eq(cartItem.cartId, userCart.id));

  const items: CartItemDTO[] = rows.map((item) => {
    const variantImg =
      item.variantImages?.find((img) => img.primary)?.image_path ??
      item.variantImages?.[0]?.image_path ??
      null;

    return {
      id: item.id,
      productId: item.productId,
      size: item.size,
      quantity: item.quantity,
      price: Number(item.price),
      productName: item.productName,
      productSlug: item.productSlug,
      productIsActive: item.productIsActive,
      currentStock: item.currentStock ?? 0,
      imageFilePath: variantImg,
      imageAlt: item.productName,
    };
  });

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return serializeCart({
    id: userCart.id,
    items,
    couponCode: userCart.couponCode,
    itemCount,
    subtotal,
  });
});

export async function getCartItemCount(userId?: string): Promise<number> {
  if (!userId) return 0;
  const cartData = await getCartData(userId);
  return cartData.itemCount;
}

export async function getRecommendedProducts(limit = 4) {
  const recommended = await db
    .select({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      comparePrice: product.comparePrice,
      averageRating: product.averageRating,
      reviewCount: product.reviewCount,
      totalStock: product.totalStock,
    })
    .from(product)
    .where(and(eq(product.isActive, true), eq(product.isFeatured, true)))
    .orderBy(desc(product.soldCount))
    .limit(limit);

  const productIds = recommended.map((p) => p.id);
  const primaryImages = await getProductsPrimaryImages(productIds);
  const imageMap = new Map(
    primaryImages.map((img) => [img.productId, img.filePath]),
  );

  return recommended.map((item) => ({
    ...item,
    price: Number(item.price),
    comparePrice: item.comparePrice ? Number(item.comparePrice) : null,
    averageRating: Number(item.averageRating),
    reviewCount: Number(item.reviewCount),
    totalStock: Number(item.totalStock),
    image: {
      filePath: imageMap.get(item.id) ?? "",
      altText: item.name,
    },
  }));
}
