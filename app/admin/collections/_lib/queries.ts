import "server-only";

import { db } from "@/database";
import { collection, product } from "@/database/schemas";
import { eq, desc, count } from "drizzle-orm";
import {
  serializeCollectionItems,
  collectionSelectSchema,
  type CollectionItemDTO,
} from "./dto";

export async function getCollections(): Promise<CollectionItemDTO[]> {
  const rows = await db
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

  return serializeCollectionItems(rows);
}

export async function getCollectionById(id: string) {
  const [row] = await db
    .select()
    .from(collection)
    .where(eq(collection.id, id))
    .limit(1);

  return row ? collectionSelectSchema.parse(row) : null;
}
