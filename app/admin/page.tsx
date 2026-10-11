import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getDashboardStats,
  getRecentOrders,
  getLowStockProducts,
  getTopSellingProducts,
  getRevenueChartData,
} from "./_lib/data";
import { StatsCards } from "./_components/stats-card";
import { ChartAreaInteractive } from "./_components/chart-area-interactive";
import { RecentOrdersTable } from "./_components/recent-orders-table";
import { QuickActions } from "./_components/quick-actions";
import { LowStockAlert } from "./_components/low-stock-alert";
import { TopProducts } from "./_components/top-products";

export default async function AdminDashboardPage() {
  const [stats, recentOrders, lowStockProducts, topProducts, chartData] =
    await Promise.all([
      getDashboardStats(),
      getRecentOrders(6),
      getLowStockProducts(10, 5),
      getTopSellingProducts(5),
      getRevenueChartData(),
    ]);

  return (
    <div className="@container/main mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold tracking-tight">Overview</h1>
          <p className="text-muted-foreground text-sm">
            Monitor sales, inventory, and customer activity.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus className="size-4" data-icon="inline-start" />
            Add product
          </Link>
        </Button>
      </header>

      <StatsCards stats={stats} />

      <ChartAreaInteractive data={chartData} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Card className="@container/card">
          <CardHeader>
            <CardTitle>Recent orders</CardTitle>
            <CardDescription>
              The latest orders placed in your store.
            </CardDescription>
            <CardAction>
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/orders">
                  View all
                  <ArrowRight className="size-4" data-icon="inline-end" />
                </Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="px-0 sm:px-6">
            <RecentOrdersTable orders={recentOrders} />
          </CardContent>
        </Card>

        <aside className="flex flex-col gap-6">
          <QuickActions lowStockCount={lowStockProducts.length} />
          <LowStockAlert products={lowStockProducts} />
          <TopProducts products={topProducts} />
        </aside>
      </div>
    </div>
  );
}
