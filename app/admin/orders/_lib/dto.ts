import { z } from "zod";

export const orderStatusSchema = z.enum([
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

export const paymentStatusSchema = z.enum([
  "pending",
  "paid",
  "failed",
  "refunded",
]);

export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;

export const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export const orderListItemDtoSchema = z.object({
  id: z.string().uuid(),
  orderNumber: z.string(),
  customerName: z.string(),
  customerEmail: z.string().email(),
  status: orderStatusSchema,
  paymentStatus: paymentStatusSchema,
  paymentMethod: z.string(),
  total: z.number().min(0),
  itemsCount: z.number().int().min(0),
  createdAt: z.date(),
});

export const orderItemDtoSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  sizeLabel: z.string(),
  imageUrl: z.string().nullable(),
  quantity: z.number().int().min(1),
  unitPrice: z.number().min(0),
  totalPrice: z.number().min(0),
});

export const orderStatusHistoryDtoSchema = z.object({
  id: z.string().uuid(),
  status: orderStatusSchema,
  note: z.string().nullable(),
  occurredAt: z.date(),
});

export const orderDetailDtoSchema = z.object({
  id: z.string().uuid(),
  orderNumber: z.string(),
  status: orderStatusSchema,
  paymentStatus: paymentStatusSchema,
  paymentMethod: z.string(),
  subtotal: z.number().min(0),
  shipping: z.number().min(0),
  discount: z.number().min(0),
  tax: z.number().min(0),
  total: z.number().min(0),
  shippingFullName: z.string(),
  shippingPhone: z.string(),
  shippingStreet: z.string(),
  shippingCity: z.string(),
  shippingState: z.string(),
  shippingPostalCode: z.string(),
  shippingCountry: z.string(),
  shippingMethod: z.string(),
  customerNote: z.string().nullable(),
  adminNote: z.string().nullable(),
  couponCode: z.string().nullable(),
  createdAt: z.date(),
  customer: z
    .object({
      id: z.string(),
      name: z.string(),
      email: z.string().email(),
      phone: z.string().nullable(),
    })
    .nullable(),
  items: z.array(orderItemDtoSchema),
  statusHistory: z.array(orderStatusHistoryDtoSchema),
});

export const orderStatsDtoSchema = z.object({
  total: z.number().int().min(0),
  pending: z.number().int().min(0),
  processing: z.number().int().min(0),
  shipped: z.number().int().min(0),
  delivered: z.number().int().min(0),
});

export type OrderListItemDTO = z.infer<typeof orderListItemDtoSchema>;
export type OrderDetailDTO = z.infer<typeof orderDetailDtoSchema>;
export type OrderStatsDTO = z.infer<typeof orderStatsDtoSchema>;

export function serializeOrderListItems(data: unknown[]): OrderListItemDTO[] {
  return data.map((item) => orderListItemDtoSchema.parse(item));
}

export function serializeOrderDetail(data: unknown): OrderDetailDTO {
  return orderDetailDtoSchema.parse(data);
}

export function serializeOrderStats(data: unknown): OrderStatsDTO {
  return orderStatsDtoSchema.parse(data);
}
