import { z } from "zod";
import { createSelectSchema } from "drizzle-zod";
import { cart, cartItem } from "@/database/schemas";
import { sizeEnum } from "@/database/schemas/enums";
import { uuidSchema } from "@/lib/validations/common";

export const selectCartSchema = createSelectSchema(cart);
export const selectCartItemSchema = createSelectSchema(cartItem);

export const addToCartSchema = z.object({
  variantId: uuidSchema.optional(),
  productId: uuidSchema.optional(),
  size: z.enum(sizeEnum.enumValues).optional(),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
}).refine(
  (data) => data.variantId || (data.productId && data.size),
  { message: "Either variantId or both productId and size must be provided" }
);

export type AddToCartInput = z.infer<typeof addToCartSchema>;

export const updateCartItemQuantitySchema = z.object({
  cartItemId: uuidSchema,
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
});

export type UpdateCartItemQuantityInput = z.infer<typeof updateCartItemQuantitySchema>;

export const cartItemIdSchema = uuidSchema;

export const applyCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "Coupon code must be at least 3 characters")
    .max(30, "Coupon code is too long")
    .toUpperCase(),
});

export type ApplyCouponInput = z.infer<typeof applyCouponSchema>;

export const syncCartItemSchema = z.object({
  variantId: uuidSchema.optional(),
  productId: uuidSchema.optional(),
  size: z.enum(sizeEnum.enumValues).optional(),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
}).refine(
  (data) => data.variantId || (data.productId && data.size),
  { message: "Either variantId or both productId and size must be provided" }
);

export const syncCartSchema = z.object({
  items: z.array(syncCartItemSchema),
});

export type SyncCartInput = z.infer<typeof syncCartSchema>;
