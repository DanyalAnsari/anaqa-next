import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { shopOrder } from "@/database/schemas";

/** Condition for a customer's card orders still waiting for payment. */
export const unpaidCardOrders = (userId: string) =>
  and(
    eq(shopOrder.userId, userId),
    eq(shopOrder.paymentMethod, "card"),
    eq(shopOrder.status, "pending"),
    inArray(shopOrder.paymentStatus, ["pending", "failed"]),
  );
