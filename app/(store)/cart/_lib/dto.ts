import { z } from "zod";
import { createSelectSchema } from "drizzle-zod";
import { cart, cartItem } from "@/database/schemas";
import { couponTermsSchema } from "@/lib/coupons/discount";

export const cartBaseSchema = createSelectSchema(cart);
export const cartItemBaseSchema = createSelectSchema(cartItem);

export const cartItemDtoSchema = cartItemBaseSchema
  .pick({
    id: true,
    size: true,
    quantity: true,
  })
  .extend({
    variantId: z.uuid(),
    productId: z.uuid(),
    sku: z.string().default(""),
    price: z.coerce.number(),
    productName: z.string(),
    productSlug: z.string(),
    productIsActive: z.boolean(),
    currentStock: z.coerce.number().int().default(0),
    imageFilePath: z.string().nullable().default(null),
    imageAlt: z.string().default(""),
  });

export type CartItemDTO = z.infer<typeof cartItemDtoSchema>;

export const cartDtoSchema = z.object({
  id: z.uuid().optional(),
  items: z.array(cartItemDtoSchema),
  couponCode: z.string().nullable().default(null),
  coupon: couponTermsSchema.nullable().default(null),
  itemCount: z.coerce.number().int().default(0),
  subtotal: z.coerce.number().default(0),
});

export type CartDTO = z.infer<typeof cartDtoSchema>;

export function serializeCartItem(data: unknown): CartItemDTO {
  return cartItemDtoSchema.parse(data);
}

export function serializeCartItems(data: unknown[]): CartItemDTO[] {
  return data.map(serializeCartItem);
}

export function serializeCart(data: unknown): CartDTO {
  return cartDtoSchema.parse(data);
}
