import { z } from "zod";
import { createSelectSchema } from "drizzle-zod";
import { shopOrder, orderItem, address } from "@/database/schemas";

export const checkoutOrderBaseSchema = createSelectSchema(shopOrder);
export const checkoutOrderItemBaseSchema = createSelectSchema(orderItem);
export const checkoutAddressBaseSchema = createSelectSchema(address);

export const checkoutConfirmationItemDtoSchema = checkoutOrderItemBaseSchema
  .pick({
    id: true,
    title: true,
    sizeLabel: true,
    imageUrl: true,
    quantity: true,
  })
  .extend({
    unitPrice: z.coerce.number(),
    totalPrice: z.coerce.number(),
  });

export type CheckoutConfirmationItemDTO = z.infer<typeof checkoutConfirmationItemDtoSchema>;

export const checkoutConfirmationDtoSchema = checkoutOrderBaseSchema
  .pick({
    id: true,
    orderNumber: true,
    status: true,
    shippingFullName: true,
    shippingPhone: true,
    shippingStreet: true,
    shippingCity: true,
    shippingState: true,
    shippingPostalCode: true,
    shippingCountry: true,
    paymentMethod: true,
    customerNote: true,
    createdAt: true,
  })
  .extend({
    subtotal: z.coerce.number(),
    shipping: z.coerce.number(),
    discount: z.coerce.number(),
    tax: z.coerce.number(),
    total: z.coerce.number(),
    items: z.array(checkoutConfirmationItemDtoSchema),
  });

export type CheckoutConfirmationDTO = z.infer<typeof checkoutConfirmationDtoSchema>;

export function serializeCheckoutConfirmation(data: unknown): CheckoutConfirmationDTO {
  return checkoutConfirmationDtoSchema.parse(data);
}
