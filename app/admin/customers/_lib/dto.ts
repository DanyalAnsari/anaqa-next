import { z } from "zod";

export const customerItemDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  image: z.string().nullable(),
  phone: z.string().nullable(),
  role: z.string(),
  banned: z.boolean(),
  banReason: z.string().nullable(),
  banExpires: z.date().nullable(),
  emailVerified: z.boolean(),
  createdAt: z.date(),
  ordersCount: z.number().int().min(0),
  totalSpent: z.number().min(0),
});

export const customerStatsDtoSchema = z.object({
  total: z.number().int().min(0),
  active: z.number().int().min(0),
  banned: z.number().int().min(0),
  verified: z.number().int().min(0),
  admins: z.number().int().min(0),
});

export const customerAddressDtoSchema = z.object({
  id: z.string().uuid(),
  label: z.string(),
  fullName: z.string(),
  phone: z.string(),
  street: z.string(),
  city: z.string(),
  state: z.string(),
  postalCode: z.string(),
  country: z.string(),
  isDefault: z.boolean(),
});

export const customerRecentOrderDtoSchema = z.object({
  id: z.string().uuid(),
  orderNumber: z.string(),
  status: z.string(),
  paymentStatus: z.string(),
  total: z.number().min(0),
  itemsCount: z.number().int().min(0),
  createdAt: z.date(),
});

export const customerDetailDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  image: z.string().nullable(),
  phone: z.string().nullable(),
  role: z.string(),
  banned: z.boolean(),
  banReason: z.string().nullable(),
  banExpires: z.date().nullable(),
  emailVerified: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
  ordersCount: z.number().int().min(0),
  totalSpent: z.number().min(0),
  addresses: z.array(customerAddressDtoSchema),
  recentOrders: z.array(customerRecentOrderDtoSchema),
  reviewsCount: z.number().int().min(0),
  wishlistCount: z.number().int().min(0),
});

export type CustomerItemDTO = z.infer<typeof customerItemDtoSchema>;
export type CustomerStatsDTO = z.infer<typeof customerStatsDtoSchema>;
export type CustomerDetailDTO = z.infer<typeof customerDetailDtoSchema>;

export function serializeCustomerItems(data: unknown[]): CustomerItemDTO[] {
  return data.map((item) => customerItemDtoSchema.parse(item));
}

export function serializeCustomerStats(data: unknown): CustomerStatsDTO {
  return customerStatsDtoSchema.parse(data);
}

export function serializeCustomerDetail(data: unknown): CustomerDetailDTO {
  return customerDetailDtoSchema.parse(data);
}
