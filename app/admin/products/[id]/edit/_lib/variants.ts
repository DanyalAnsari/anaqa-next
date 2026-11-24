import "server-only";
import { eq } from "drizzle-orm";
import { productVariant, type ProductVariant } from "@/database/schemas";
import { ConflictError } from "@/lib/errors";
import type { Transaction } from "@/lib/orders/cancel";
import type { ProductInput } from "../../../_lib/validations";

/**
 * Saves a product's variants, keeping their IDs and any stock sold while the
 * form was open. Returns the new total stock.
 */
export async function saveVariants(
  tx: Transaction,
  productId: string,
  variants: ProductInput["variants"],
  loadedStock: ProductInput["loadedStock"] = {},
): Promise<number> {
  // Locked by id, like placeOrder, to avoid deadlocks
  const existing = await tx
    .select()
    .from(productVariant)
    .where(eq(productVariant.productId, productId))
    .orderBy(productVariant.id)
    .for("update");

  const existingBySize = new Map(existing.map((v) => [v.size, v]));
  const submittedBySize = new Map(variants.map((v) => [v.size, v]));

  for (const current of existing) {
    const loaded = loadedStock[current.size];
    const unedited = submittedBySize.get(current.size)?.stock === loaded;
    if (loaded === undefined || (current.stock !== loaded && !unedited)) {
      throw new ConflictError(
        `Stock for size ${current.size} changed. Reload the page and try again.`,
      );
    }
  }

  const kept: { current: ProductVariant; next: (typeof variants)[number] }[] =
    [];
  for (const current of existing) {
    const next = submittedBySize.get(current.size);
    if (next) {
      const unedited = next.stock === loadedStock[current.size];
      kept.push({
        current,
        next: { ...next, stock: unedited ? current.stock : next.stock },
      });
    } else {
      await tx
        .delete(productVariant)
        .where(eq(productVariant.id, current.id));
    }
  }

  // SKUs are unique, so free the old ones before writing the new ones
  for (const { current, next } of kept) {
    if (current.sku === next.sku) continue;
    await tx
      .update(productVariant)
      .set({ sku: `tmp-${current.id}` })
      .where(eq(productVariant.id, current.id));
  }
  for (const { current, next } of kept) {
    await tx
      .update(productVariant)
      .set(next)
      .where(eq(productVariant.id, current.id));
  }

  const added = variants.filter((v) => !existingBySize.has(v.size));
  for (const variant of added) {
    await tx.insert(productVariant).values({ ...variant, productId });
  }

  return [...kept.map(({ next }) => next), ...added].reduce(
    (sum, variant) => sum + variant.stock,
    0,
  );
}
