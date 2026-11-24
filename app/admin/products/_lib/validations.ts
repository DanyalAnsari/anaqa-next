import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { product, productVariant } from "@/database/schemas";
import { uuidSchema } from "@/lib/validations/common";

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export const GENDERS = ["men", "women", "unisex"] as const;

export const variantImageInputSchema = z.object({
  image_path: z.string().trim().min(1, "Image path is required"),
  primary: z.boolean().default(false),
});

export const productVariantInputSchema = createInsertSchema(productVariant, {
  size: z.enum(SIZES),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  sku: z.string().trim().min(1, "SKU is required"),
  isPrimary: z.boolean().default(false),
  variantImages: z.array(variantImageInputSchema).default([]),
}).pick({
  size: true,
  stock: true,
  sku: true,
  isPrimary: true,
  variantImages: true,
});

export const productInputSchema = createInsertSchema(product, {
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  description: z.string().trim().max(10_000).optional(),
  shortDescription: z.string().trim().max(500).optional(),
  price: z.coerce.number().min(0, "Price must be positive"),
  comparePrice: z.coerce.number().min(0).optional(),
  categoryId: uuidSchema,
  collectionId: uuidSchema.optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
  gender: z.enum(GENDERS),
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
  .extend({
    variants: z
      .array(productVariantInputSchema)
      .min(1, "At least one variant is required")
      .refine(
        (variants) =>
          new Set(variants.map((v) => v.size)).size === variants.length,
        "Each size can only be used once",
      )
      .refine(
        (variants) =>
          new Set(variants.map((v) => v.sku)).size === variants.length,
        "Each SKU can only be used once",
      ),
    /** Stock per size when the edit form loaded, to detect sales since then. */
    loadedStock: z.partialRecord(z.enum(SIZES), z.number().int()).optional(),
  });

export type ProductInput = z.infer<typeof productInputSchema>;
export type ProductVariantInput = z.infer<typeof productVariantInputSchema>;
