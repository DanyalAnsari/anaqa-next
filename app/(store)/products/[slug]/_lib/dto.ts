import { z } from "zod";
import { createSelectSchema } from "drizzle-zod";
import { product, productVariant, review } from "@/database/schemas";

export const productBaseSchema = createSelectSchema(product);
export const productVariantBaseSchema = createSelectSchema(productVariant);
export const reviewBaseSchema = createSelectSchema(review);

export const variantImageDtoSchema = z.object({
  image_path: z.string(),
  primary: z.boolean().optional().default(false),
});

export type VariantImageDTO = z.infer<typeof variantImageDtoSchema>;

export const productVariantDetailDtoSchema = productVariantBaseSchema
  .pick({
    id: true,
    size: true,
    stock: true,
    sku: true,
    isPrimary: true,
  })
  .extend({
    variantImages: z.array(variantImageDtoSchema).nullable().optional().default([]),
  });

export type ProductVariantDetailDTO = z.infer<typeof productVariantDetailDtoSchema>;

export const productDetailDtoSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable().optional(),
  shortDescription: z.string().nullable().optional(),
  price: z.coerce.number(),
  comparePrice: z.coerce.number().nullable().optional(),
  categoryId: z.uuid().nullable().optional(),
  tags: z.array(z.string()).nullable().optional().default([]),
  gender: z.string().nullable().optional(),
  totalStock: z.coerce.number().int().default(0),
  averageRating: z.coerce.number().default(0),
  reviewCount: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
  category: z
    .object({
      name: z.string(),
      slug: z.string(),
    })
    .nullable()
    .optional(),
  variants: z.array(productVariantDetailDtoSchema),
});

export type ProductDetailDTO = z.infer<typeof productDetailDtoSchema>;

export const productReviewDtoSchema = reviewBaseSchema
  .pick({
    id: true,
    rating: true,
    title: true,
    comment: true,
    isVerifiedPurchase: true,
    createdAt: true,
  })
  .extend({
    userName: z.string().optional().default("Anonymous"),
    userAvatar: z.string().nullable().optional().default(null),
  });

export type ProductReviewDTO = z.infer<typeof productReviewDtoSchema>;

export function serializeProductDetail(data: unknown): ProductDetailDTO {
  return productDetailDtoSchema.parse(data);
}

export function serializeProductReviews(data: unknown[]): ProductReviewDTO[] {
  return data.map((item) => productReviewDtoSchema.parse(item));
}
