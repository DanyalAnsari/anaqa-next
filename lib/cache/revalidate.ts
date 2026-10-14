import "server-only";

import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS } from "./tags";

export function revalidateStorefrontCatalog() {
  revalidateTag(CACHE_TAGS.products, "max");
  revalidateTag(CACHE_TAGS.featuredProducts, "max");
  revalidateTag(CACHE_TAGS.categories, "max");
  revalidateTag(CACHE_TAGS.collections, "max");
  revalidateTag(CACHE_TAGS.shopFilters, "max");
  revalidateTag(CACHE_TAGS.searchCategories, "max");

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/collections");
  revalidatePath("/search");
  revalidatePath("/products/[slug]", "page");
}

export function revalidateProduct(slug: string, productId?: string) {
  revalidateTag(CACHE_TAGS.product(slug), "max");
  revalidateTag(CACHE_TAGS.products, "max");
  revalidateTag(CACHE_TAGS.featuredProducts, "max");
  revalidateTag(CACHE_TAGS.shopFilters, "max");
  if (productId) {
    revalidateTag(CACHE_TAGS.productReviews(productId), "max");
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/products/${slug}`);
  revalidatePath("/products/[slug]", "page");
}

export function revalidateCollection(slug?: string) {
  revalidateTag(CACHE_TAGS.collections, "max");
  if (slug) {
    revalidateTag(CACHE_TAGS.collection(slug), "max");
    revalidatePath(`/collections/${slug}`);
  }
  revalidatePath("/");
  revalidatePath("/collections");
}

export function revalidateCategory() {
  revalidateTag(CACHE_TAGS.categories, "max");
  revalidateTag(CACHE_TAGS.searchCategories, "max");
  revalidateTag(CACHE_TAGS.shopFilters, "max");
  revalidatePath("/");
  revalidatePath("/shop");
}

export function revalidateCouponSurfaces() {
  revalidatePath("/cart");
  revalidatePath("/checkout");
}
