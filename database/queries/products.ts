import "server-only";

import { inArray } from "drizzle-orm";
import { db } from "@/database";
import { product } from "@/database/schemas";

export interface ProductPrimaryImage {
  productId: string;
  filePath: string;
  altText: string | null;
}

export const getProductsPrimaryImages = async (
  productIds: string[],
): Promise<ProductPrimaryImage[]> => {
  if (!productIds.length) return [];

  const rows = await db
    .select({
      id: product.id,
      thumbnail: product.thumbnail,
      name: product.name,
    })
    .from(product)
    .where(inArray(product.id, productIds));

  return rows.map((r) => ({
    productId: r.id,
    filePath: r.thumbnail,
    altText: r.name,
  }));
};
