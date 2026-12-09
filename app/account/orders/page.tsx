import { OrdersClient } from "./_components/orders-client";
import { requireUserSession } from "@/lib/auth/server";
import { getUserOrders } from "./_lib/queries";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Order History | Anaqa",
  description: "View and track your past orders.",
};

import { PageHeader } from "@/components/shared/page-header";

export default async function OrdersPage() {
  const session = await requireUserSession("/auth/sign-in");
  const orders = await getUserOrders(session.user.id);

  return (
    <div className="space-y-8">
      <PageHeader title="Order History" description="View and track all your orders." />

      <OrdersClient orders={orders} />
    </div>
  );
}
