import { requireUserSession } from "@/lib/auth/server";
import { eq, asc } from "drizzle-orm";
import { WishlistClient } from "./_components/wishlist-client";
import { db } from "@/database";
import { product, wishlist } from "@/database/schemas";
import { getProductsPrimaryImages } from "@/database/data/products";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Wishlist | Anaqa",
  description: "View products you've saved for later.",
};

export default async function WishlistPage() {
  const session = await requireUserSession("/auth/sign-in");

  const items = await db
    .select({
      productId: wishlist.productId,
      createdAt: wishlist.createdAt,
      product: {
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        comparePrice: product.comparePrice,
        isActive: product.isActive,
        totalStock: product.totalStock,
        averageRating: product.averageRating,
        reviewCount: product.reviewCount,
      },
    })
    .from(wishlist)
    .innerJoin(product, eq(wishlist.productId, product.id))
    .where(eq(wishlist.userId, session.user.id))
    .orderBy(asc(wishlist.createdAt));

  const productIds = items.map((i) => i.productId);
  const primaryImages = await getProductsPrimaryImages(productIds);
  const imageMap = new Map(primaryImages.map((img) => [img.productId, img]));

  const wishlistItems = items.map((item) => ({
    productId: item.productId,
    createdAt: item.createdAt,
    product: {
      ...item.product,
      price: Number(item.product.price),
      comparePrice: item.product.comparePrice
        ? Number(item.product.comparePrice)
        : null,
      averageRating: Number(item.product.averageRating),
      image: imageMap.get(item.productId) ?? null,
    },
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Wishlist</h1>
        <p className="text-muted-foreground mt-1">
          Items you&apos;ve saved for later.
        </p>
      </div>

      <WishlistClient items={wishlistItems} />
    </div>
  );
}
