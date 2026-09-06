import "server-only";

import { revalidatePath } from "next/cache";

export function revalidateStorefrontCatalog() {
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/collections");
  revalidatePath("/products/[slug]", "page");
}

export function revalidateCouponSurfaces() {
  revalidatePath("/cart");
  revalidatePath("/checkout");
}
