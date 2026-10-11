import "server-only";

import { cache } from "react";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/database";
import { cart, cartItem, product, productVariant } from "@/database/schemas";
import { getProductsPrimaryImages } from "./products";

export interface CartItemData {
  id: string;
  productId: string;
  size: string;
  quantity: number;
  price: number;
  productName: string;
  productSlug: string;
  productIsActive: boolean;
  currentStock: number;
  imageFilePath: string | null;
  imageAlt: string;
}

export interface CartData {
  items: CartItemData[];
  couponCode: string | null;
}

const emptyCart: CartData = { items: [], couponCode: null };

export const getCartData = cache(async (userId?: string): Promise<CartData> => {
  if (!userId) return emptyCart;

  const [userCart] = await db
    .select({ id: cart.id, couponCode: cart.couponCode })
    .from(cart)
    .where(eq(cart.userId, userId))
    .limit(1);

  if (!userCart) return emptyCart;

  const items = await db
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

  return {
    items: items.map((item) => {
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
    }),
    couponCode: userCart.couponCode,
  };
});

export async function getRecommendedProducts() {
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
    .limit(4);

  const productIds = recommended.map((p) => p.id);
  const primaryImages = await getProductsPrimaryImages(productIds);
  const imageMap = new Map(
    primaryImages.map((img) => [img.productId, img.filePath]),
  );

  return recommended.map((item) => ({
    id: item.id,
    name: item.name,
    slug: item.slug,
    price: Number(item.price),
    comparePrice: item.comparePrice ? Number(item.comparePrice) : null,
    averageRating: Number(item.averageRating),
    reviewCount: item.reviewCount,
    totalStock: item.totalStock,
    image: {
      filePath: imageMap.get(item.id) ?? "",
      altText: item.name,
    },
  }));
}
