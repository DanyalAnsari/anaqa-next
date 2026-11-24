import { z } from "zod";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { shopOrder } from "@/database/schemas";
import { uuidSchema } from "@/lib/validations/common";

export const selectShopOrderSchema = createSelectSchema(shopOrder);

export const checkoutFormSchema = z.object({
  addressId: uuidSchema,
  paymentMethod: z.enum(["card", "cod"]),
  note: z.string().trim().max(500).optional(),
  terms: z.literal("on"),
  /** Total the customer saw; only compared, never charged. */
  expectedTotal: z.string().regex(/^\d+\.\d{2}$/, "Invalid order total"),
});

export type CheckoutFormInput = z.infer<typeof checkoutFormSchema>;

export const orderInsertSchema = createInsertSchema(shopOrder).pick({
  orderNumber: true,
  userId: true,
  subtotal: true,
  shipping: true,
  discount: true,
  tax: true,
  total: true,
  shippingFullName: true,
  shippingPhone: true,
  shippingStreet: true,
  shippingCity: true,
  shippingState: true,
  shippingPostalCode: true,
  shippingCountry: true,
  shippingMethod: true,
  paymentMethod: true,
  customerNote: true,
  couponCode: true,
  couponDiscountType: true,
  couponDiscountValue: true,
});

export type OrderInsertData = z.infer<typeof orderInsertSchema>;
