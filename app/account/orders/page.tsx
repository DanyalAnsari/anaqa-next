import { OrdersClient } from "./_components/orders-client";
import { requireUserSession } from "@/lib/auth/server";
import { getUserOrders } from "./_lib/queries";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Order History | Anaqa",
  description: "View and track your past orders.",
};

export default async function OrdersPage() {
  const session = await requireUserSession("/auth/sign-in");
  const orders = await getUserOrders(session.user.id);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Order History</h1>
        <p className="text-muted-foreground mt-1">
          View and track all your orders.
        </p>
      </div>

      <OrdersClient orders={orders} />
    </div>
  );
}
