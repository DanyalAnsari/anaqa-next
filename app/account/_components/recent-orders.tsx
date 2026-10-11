import { getRecentOrders } from "@/app/account/orders/_lib/queries";
import Link from "next/link";
import {
  Empty,
  EmptyMedia,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Package, ArrowRight } from "lucide-react";
import { cn, formatPrice, formatDate } from "@/lib/utils";
import { OrderStatusBadge } from "@/app/account/orders/_components/order-status-badge";

export async function RecentOrders({ userId }: { userId: string }) {
  const orders = await getRecentOrders(userId, 3);

  if (orders.length === 0) {
    return (
      <Empty className="min-h-45 py-8">
        <EmptyMedia variant="icon">
          <Package className="h-5 w-5" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>No Orders Yet</EmptyTitle>
          <EmptyDescription>
            Start shopping to see your orders here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => {
        const itemCount = order.itemCount;
        return (
          <Link
            key={order.id}
            href={`/account/orders/${order.id}`}
            className={cn(
              "group flex items-center justify-between p-4",
              "border border-border/50 rounded-xl",
              "hover:border-primary/50 hover:bg-accent/30 transition-all",
            )}
          >
            <div className="space-y-1">
              <p className="font-semibold text-sm group-hover:text-primary transition-colors flex items-center gap-2">
                {order.orderNumber}
                <ArrowRight className="h-3 w-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDate(order.createdAt)} · {itemCount}{" "}
                {itemCount === 1 ? "item" : "items"}
              </p>
            </div>
            <div className="text-right space-y-1">
              <p className="font-semibold text-sm">
                {formatPrice(order.total)}
              </p>
              <OrderStatusBadge
                status={order.status}
                showIcon={false}
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
