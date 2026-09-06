import { z } from "zod";

const SORT_OPTIONS = [
  "newest",
  "price-asc",
  "price-desc",
  "popular",
  "rating",
  "name",
] as const;
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
const GENDERS = ["women", "men", "unisex"] as const;

const optionalPrice = z.preprocess(
  (value) => (value === "" || value === undefined ? undefined : value),
  z.coerce.number().finite().min(0).optional(),
);

const shopSearchParamsSchema = z.object({
  category: z.string().trim().min(1).max(100).optional(),
  search: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((value) => value || undefined),
  sort: z.enum(SORT_OPTIONS).catch("newest"),
  page: z.coerce.number().int().min(1).catch(1),
  minPrice: optionalPrice,
  maxPrice: optionalPrice,
  sizes: z
    .string()
    .optional()
    .transform((value) => (value ? value.split(",").filter(Boolean) : []))
    .pipe(z.array(z.enum(SIZES)).max(SIZES.length)),
  inStock: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => value === "true"),
  onSale: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => value === "true"),
  gender: z.enum(GENDERS).optional(),
});

export type ShopFilters = z.infer<typeof shopSearchParamsSchema>;

export type RawShopSearchParams = Record<string, string | string[] | undefined>;

export function parseShopSearchParams(searchParams: RawShopSearchParams) {
  const normalizedParams = Object.fromEntries(
    Object.entries(searchParams).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value,
    ]),
  );
  const parsed = shopSearchParamsSchema.safeParse(normalizedParams);
  if (
    !parsed.success ||
    (parsed.data.minPrice ?? 0) > (parsed.data.maxPrice ?? Infinity)
  ) {
    return shopSearchParamsSchema.parse({});
  }

  return parsed.data;
}
