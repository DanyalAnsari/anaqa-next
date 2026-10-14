export const CACHE_TAGS = {
  products: "products",
  product: (slug: string) => `product-${slug}`,
  productReviews: (productId: string) => `product-reviews-${productId}`,
  featuredProducts: "featured-products",
  categories: "categories",
  collections: "collections",
  collection: (slug: string) => `collection-${slug}`,
  searchCategories: "search-categories",
  shopFilters: "shop-filters",
} as const;

export const CACHE_TIMES = {
  oneHour: 3600,
  oneDay: 86400,
  short: 300, // 5 minutes
} as const;
