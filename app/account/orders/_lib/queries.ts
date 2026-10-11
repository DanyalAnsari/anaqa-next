import "server-only";

import { db } from "@/database";
import { uuidSchema } from "@/lib/validations/common";
import {
  type OrderDTO,
  type OrderDetailDTO,
  type RecentOrderDTO,
  serializeOrders,
  serializeOrderDetail,
  serializeRecentOrders,
} from "./dto";

export { type RecentOrderDTO } from "./dto";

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

export async function getRecentOrders(
  userId: string,
  limit = 3,
): Promise<RecentOrderDTO[]> {
  const orders = await db.query.shopOrder.findMany({
    where: (order, { eq }) => eq(order.userId, userId),
    orderBy: (order, { desc }) => [desc(order.createdAt)],
    limit,
    columns: {
      id: true,
      orderNumber: true,
      status: true,
      total: true,
      createdAt: true,
    },
    with: {
      items: {
        columns: {
          id: true,
        },
      },
    },
  });

  const rawOrders = orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    total: Number(order.total),
    createdAt: order.createdAt,
    itemCount: order.items.length,
  }));

  return serializeRecentOrders(rawOrders);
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
