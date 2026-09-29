import "server-only";

import { db } from "@/database";
import { uuidSchema } from "@/lib/validations/common";
import {
  type OrderDTO,
  type OrderDetailDTO,
  serializeOrders,
  serializeOrderDetail,
} from "./dto";

export async function getUserOrders(userId: string): Promise<OrderDTO[]> {
  const orders = await db.query.shopOrder.findMany({
    where: (order, { eq }) => eq(order.userId, userId),
    orderBy: (order, { desc }) => [desc(order.createdAt)],
    with: {
      items: true,
    },
  });

  return serializeOrders(orders);
}

export async function getOrderById(
  orderId: string,
  userId: string,
): Promise<OrderDetailDTO | null> {
  const parsed = uuidSchema.safeParse(orderId);
  if (!parsed.success) return null;

  const order = await db.query.shopOrder.findFirst({
    where: (order, { and, eq }) =>
      and(eq(order.id, parsed.data), eq(order.userId, userId)),
    with: {
      items: true,
      statusHistory: {
        orderBy: (history, { asc }) => [asc(history.occurredAt)],
      },
    },
  });

  if (!order) return null;

  return serializeOrderDetail(order);
}
