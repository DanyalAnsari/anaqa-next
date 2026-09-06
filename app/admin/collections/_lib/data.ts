import "server-only";

import { db } from "@/database";
import { collection, product } from "@/database/schemas";
import { eq, desc, count } from "drizzle-orm";
import { collectionSelectSchema } from "@/lib/validations/select";

export interface CollectionItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageFilePath: string;
  isActive: boolean;
  isFeatured: boolean;
  productCount: number;
  createdAt: Date;
}

export async function getCollections(): Promise<CollectionItem[]> {
  return db
    .select({
      id: collection.id,
      name: collection.name,
      slug: collection.slug,
      description: collection.description,
      imageFilePath: collection.imageFilePath,
      isActive: collection.isActive,
      isFeatured: collection.isFeatured,
      productCount: count(product.id),
      createdAt: collection.createdAt,
    })
    .from(collection)
    .leftJoin(product, eq(product.collectionId, collection.id))
    .groupBy(collection.id)
    .orderBy(desc(collection.createdAt));
}
export async function getCollectionById(id: string) {
  const [row] = await db
    .select()
    .from(collection)
    .where(eq(collection.id, id))
    .limit(1);
  return row ? collectionSelectSchema.parse(row) : null;
}
