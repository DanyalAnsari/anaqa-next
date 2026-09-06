import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import {
  category,
  collection,
  coupon,
  product,
  productVariant,
} from "@/database/schemas";
import { uuidSchema } from "./common";

export const categoryMutationSchema = createInsertSchema(category, {
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2),
  description: z.string().trim().max(2_000).optional(),
  parentCategoryId: uuidSchema.optional(),
  level: z.coerce.number().int().min(0).default(0),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
}).pick({
  name: true,
  slug: true,
  description: true,
  parentCategoryId: true,
  level: true,
  sortOrder: true,
  isActive: true,
});

export const couponMutationSchema = createInsertSchema(coupon, {
  code: z
    .string()
    .trim()
    .min(3)
    .transform((value) => value.toUpperCase()),
  description: z.string().trim().max(2_000).optional(),
  discountValue: z.coerce.number().min(0),
  minimumPurchase: z.coerce.number().min(0).optional(),
  maximumDiscount: z.coerce.number().min(0).optional(),
  usageLimit: z.coerce.number().int().min(1),
  perUserLimit: z.coerce.number().int().min(1).default(1),
  validFrom: z.coerce.date(),
  validUntil: z.coerce.date(),
  isActive: z.boolean().default(true),
}).pick({
  code: true,
  description: true,
  discountType: true,
  discountValue: true,
  minimumPurchase: true,
  maximumDiscount: true,
  usageLimit: true,
  perUserLimit: true,
  validFrom: true,
  validUntil: true,
  isActive: true,
});

export const collectionMutationSchema = createInsertSchema(collection, {
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2).optional(),
  description: z.string().trim().max(2_000).optional(),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
}).pick({
  name: true,
  slug: true,
  description: true,
  isActive: true,
  isFeatured: true,
});

export const variantImageSchema = z.object({
  image_path: z.string().min(1),
  primary: z.boolean().default(false),
});

export const productVariantMutationSchema = createInsertSchema(productVariant, {
  stock: z.coerce.number().int().min(0),
  sku: z.string().trim().min(1),
  isPrimary: z.boolean().default(false),
  variantImages: z.array(variantImageSchema).default([]),
}).pick({
  size: true,
  stock: true,
  sku: true,
  isPrimary: true,
  variantImages: true,
});

export const productMutationSchema = createInsertSchema(product, {
  name: z.string().trim().min(2),
  description: z.string().trim().max(10_000).optional(),
  shortDescription: z.string().trim().max(500).optional(),
  price: z.coerce.number().min(0),
  comparePrice: z.coerce.number().min(0).optional(),
  categoryId: uuidSchema,
  collectionId: uuidSchema.optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
})
  .pick({
    name: true,
    description: true,
    shortDescription: true,
    price: true,
    comparePrice: true,
    categoryId: true,
    collectionId: true,
    tags: true,
    gender: true,
    isActive: true,
    isFeatured: true,
  })
  .extend({ variants: z.array(productVariantMutationSchema).min(1) });
