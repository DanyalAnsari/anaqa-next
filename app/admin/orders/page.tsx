import { Card, CardContent } from "@/components/ui/card";
import { ShoppingBag, Clock, Truck, CheckCircle2 } from "lucide-react";
import { parsePage } from "@/lib/validations/common";
import { getOrders, getOrderStats } from "./_lib/queries";
import { OrdersTable } from "./_components/orders-table";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";

interface PageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
    payment?: string;
    page?: string;
  }>;
}

function StatsCards({
  stats,
}: {
  stats: Awaited<ReturnType<typeof getOrderStats>>;
}) {
  const cards = [
    {
      label: "Total Orders",
      value: stats.total,
      icon: ShoppingBag,
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock,
    },
    {
      label: "Shipped",
      value: stats.shipped,
      icon: Truck,
    },
    {
      label: "Delivered",
      value: stats.delivered,
      icon: CheckCircle2,
    },
  ];

  return (
    <StatCardGrid>
      {cards.map((c) => (
        <StatCard key={c.label} label={c.label} value={c.value} icon={c.icon} />
      ))}
    </StatCardGrid>
  );
}

export default async function OrdersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = parsePage(params.page);

  const [ordersData, stats] = await Promise.all([
    getOrders({
      search: params.search,
      status: params.status,
      paymentStatus: params.payment,
      page,
    }),
    getOrderStats(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">Orders</h1>
        <p className="text-muted-foreground text-sm">
          Manage and track customer orders.
        </p>
      </div>
      <StatsCards stats={stats} />
      <Card>
        <CardContent className="pt-6">
          <OrdersTable {...ordersData} />
        </CardContent>
      </Card>
    </div>
  );
}
