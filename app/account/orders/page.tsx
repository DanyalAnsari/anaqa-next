import { OrdersClient } from "./_components/orders-client";
import { requireUserSession } from "@/lib/auth/server";
import { getUserOrders } from "./_lib/queries";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Order History | Anaqa",
  description: "View and track your past orders.",
};

import { ShinyText } from "@/components/ui/shiny-text";

export default async function OrdersPage() {
  const session = await requireUserSession("/auth/sign-in");
  const orders = await getUserOrders(session.user.id);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="border-b pb-6">
        <h1
          className="text-2xl md:text-3xl font-normal tracking-tight"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Order <ShinyText text="History" shineColor="rgba(212, 175, 55, 0.95)" />
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          View and track all your orders.
        </p>
      </div>

      <OrdersClient orders={orders} />
    </div>
  );
}
