import { z } from "zod";
import { createSelectSchema } from "drizzle-zod";
import { shopOrder, orderItem, orderStatusHistory } from "@/database/schemas";

// Base schemas generated via drizzle-zod
export const orderItemBaseSchema = createSelectSchema(orderItem);
export const shopOrderBaseSchema = createSelectSchema(shopOrder);
export const orderStatusHistoryBaseSchema = createSelectSchema(orderStatusHistory);

// Serialized Item Schema
export const orderItemDtoSchema = orderItemBaseSchema.extend({
  unitPrice: z.coerce.number(),
  totalPrice: z.coerce.number(),
});

export type OrderItemDTO = z.infer<typeof orderItemDtoSchema>;

// Serialized Order (Summary for List view)
export const orderDtoSchema = shopOrderBaseSchema.extend({
  subtotal: z.coerce.number(),
  shipping: z.coerce.number(),
  discount: z.coerce.number(),
  tax: z.coerce.number(),
  total: z.coerce.number(),
  couponDiscountValue: z.coerce.number().nullable().optional(),
  items: z.array(orderItemDtoSchema),
});

export type OrderDTO = z.infer<typeof orderDtoSchema>;

// Serialized Status History
export const orderStatusHistoryDtoSchema = orderStatusHistoryBaseSchema;
export type OrderStatusHistoryDTO = z.infer<typeof orderStatusHistoryDtoSchema>;

// Serialized Order Detail (Full View with history and full address snapshot)
export const orderDetailDtoSchema = orderDtoSchema.extend({
  statusHistory: z.array(orderStatusHistoryDtoSchema),
});

export type OrderDetailDTO = z.infer<typeof orderDetailDtoSchema>;

export function serializeOrder(order: unknown): OrderDTO {
  return orderDtoSchema.parse(order);
}

export function serializeOrders(orders: unknown[]): OrderDTO[] {
  return orders.map(serializeOrder);
}

export function serializeOrderDetail(order: unknown): OrderDetailDTO {
  return orderDetailDtoSchema.parse(order);
}
