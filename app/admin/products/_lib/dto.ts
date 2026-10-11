import { z } from "zod";
import { createSelectSchema } from "drizzle-zod";
import { product, productVariant, category } from "@/database/schemas";
import type { VariantImage } from "@/types/product";

// Base schemas generated via drizzle-zod
export const productBaseSchema = createSelectSchema(product);
export const productVariantBaseSchema = createSelectSchema(productVariant);
export const categoryBaseSchema = createSelectSchema(category);

// Product List Item DTO (for table list view)
export const productListItemDtoSchema = productBaseSchema
  .pick({
    id: true,
    name: true,
    slug: true,
    totalStock: true,
    isActive: true,
    isFeatured: true,
    soldCount: true,
    createdAt: true,
  })
  .extend({
    price: z.coerce.number(),
    comparePrice: z.coerce.number().nullable(),
    categoryName: z.string(),
    primaryImage: z.string().nullable(),
  });

export type ProductListItemDTO = z.infer<typeof productListItemDtoSchema>;
export type ProductListItem = ProductListItemDTO;

// Variant DTO
export const productVariantDtoSchema = productVariantBaseSchema
  .pick({
    id: true,
    size: true,
    stock: true,
    sku: true,
    isPrimary: true,
  })
  .extend({
    variantImages: z.custom<VariantImage[]>().optional().default([]),
  });

export type ProductVariantDTO = z.infer<typeof productVariantDtoSchema>;

// Product Detail DTO (for edit / view)
export const productDetailDtoSchema = productBaseSchema
  .pick({
    id: true,
    name: true,
    slug: true,
    description: true,
    shortDescription: true,
    categoryId: true,
    collectionId: true,
    tags: true,
    gender: true,
    isActive: true,
    isFeatured: true,
  })
  .extend({
    price: z.coerce.number(),
    comparePrice: z.coerce.number().nullable(),
    images: z
      .array(
        z.object({
          id: z.string(),
          filePath: z.string(),
          altText: z.string().nullable(),
          position: z.number(),
        }),
      )
      .default([]),
    variants: z.array(productVariantDtoSchema),
  });

export type ProductDetailDTO = z.infer<typeof productDetailDtoSchema>;
export type ProductDetail = ProductDetailDTO;

// Category Option DTO (for dropdowns)
export const categoryOptionDtoSchema = categoryBaseSchema.pick({
  id: true,
  name: true,
  slug: true,
});

export type CategoryOptionDTO = z.infer<typeof categoryOptionDtoSchema>;
export type CategoryOption = CategoryOptionDTO;

// Product Stats DTO
export const productStatsDtoSchema = z.object({
  total: z.coerce.number().int(),
  active: z.coerce.number().int(),
  lowStock: z.coerce.number().int(),
  featured: z.coerce.number().int(),
});

export type ProductStatsDTO = z.infer<typeof productStatsDtoSchema>;
export type ProductStats = ProductStatsDTO;

// Products Filters Type
export interface ProductsFilters {
  search?: string;
  status?: "all" | "active" | "inactive";
  page?: number;
  pageSize?: number;
}

// Products Result DTO (paginated list result)
export const productsResultDtoSchema = z.object({
  products: z.array(productListItemDtoSchema),
  total: z.number().int(),
  page: z.number().int(),
  pageSize: z.number().int(),
  totalPages: z.number().int(),
});

export type ProductsResultDTO = z.infer<typeof productsResultDtoSchema>;

// Serializer functions
export function serializeProductListItem(data: unknown): ProductListItemDTO {
  return productListItemDtoSchema.parse(data);
}

export function serializeProductList(data: unknown[]): ProductListItemDTO[] {
  return z.array(productListItemDtoSchema).parse(data);
}

export function serializeProductDetail(data: unknown): ProductDetailDTO {
  return productDetailDtoSchema.parse(data);
}

export function serializeProductStats(data: unknown): ProductStatsDTO {
  return productStatsDtoSchema.parse(data);
}

export function serializeCategoryOptions(data: unknown[]): CategoryOptionDTO[] {
  return z.array(categoryOptionDtoSchema).parse(data);
}
