import "server-only";

import { unstable_cache } from "next/cache";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/database";
import { collection, product } from "@/database/schemas";
import { getProductsPrimaryImages } from "@/database/data/products";
import { CACHE_TAGS, CACHE_TIMES } from "@/lib/cache/tags";
import { serializeCollectionDetail, type CollectionDetailDTO } from "./dto";
import { serializeStoreCollections, type StoreCollectionDTO } from "@/app/(store)/_lib/dto";

export async function getCollectionDetail(
  slug: string,
): Promise<CollectionDetailDTO | null> {
  return unstable_cache(
    async () => {
      const [coll] = await db
        .select({
          id: collection.id,
          name: collection.name,
          slug: collection.slug,
          description: collection.description,
          imageFilePath: collection.imageFilePath,
          isActive: collection.isActive,
        })
        .from(collection)
        .where(and(eq(collection.slug, slug), eq(collection.isActive, true)))
        .limit(1);

      if (!coll) return null;

      const products = await db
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
        .where(and(eq(product.collectionId, coll.id), eq(product.isActive, true)))
        .orderBy(desc(product.createdAt));

      const productIds = products.map((p) => p.id);
      const primaryImages = await getProductsPrimaryImages(productIds);
      const imageMap = new Map(
        primaryImages.map((img) => [img.productId, img.filePath]),
      );

      const serializedProducts = products.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: Number(p.price),
        comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
        averageRating: Number(p.averageRating),
        reviewCount: p.reviewCount,
        totalStock: p.totalStock,
        image: {
          filePath: imageMap.get(p.id) ?? "",
          altText: p.name,
        },
      }));

      return serializeCollectionDetail({
        ...coll,
        products: serializedProducts,
      });
    },
    ["collection-detail", slug],
    {
      tags: [CACHE_TAGS.collection(slug), CACHE_TAGS.collections],
      revalidate: CACHE_TIMES.oneHour,
    },
  )();
}

export async function getAllCollections(): Promise<StoreCollectionDTO[]> {
  return unstable_cache(
    async () => {
      const collections = await db
        .select({
          id: collection.id,
          name: collection.name,
          slug: collection.slug,
          description: collection.description,
          imageFilePath: collection.imageFilePath,
          isActive: collection.isActive,
        })
        .from(collection)
        .where(eq(collection.isActive, true))
        .orderBy(desc(collection.createdAt));

      return serializeStoreCollections(collections);
    },
    ["all-collections"],
    {
      tags: [CACHE_TAGS.collections],
      revalidate: CACHE_TIMES.oneHour,
    },
  )();
}
