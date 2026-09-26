export const BRAND = "Anāqa";

export const PRICE_MIN = 0;
export const PRICE_MAX = 500;
export const FILTER_KEYS = [
  "category",
  "sizes",
  "inStock",
  "onSale",
  "gender",
] as const;
export const GENDERS = ["women", "men", "unisex"] as const;

export const AVATAR_MAX_SIZE = 5 * 1024 * 1024; // 5MB
export const AVATAR_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
];

