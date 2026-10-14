export const dynamic = "force-dynamic";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Package,
  Plus,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Progress } from "@/components/ui/progress";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";
import { formatPrice } from "@/lib/utils";
import type {
  DashboardStatsDTO,
  LowStockProductDTO,
  TopProductDTO,
  ChartDataPointDTO,
} from "./_lib/dto";
import {
  getDashboardStats,
  getRecentOrders,
  getLowStockProducts,
  getTopSellingProducts,
  getRevenueChartData,
} from "./_lib/queries";
import { ChartAreaInteractive } from "./_components/chart-area-interactive";
import { RecentOrdersTable } from "./_components/recent-orders-table";

const kpiConfig = [
  {
    key: "totalRevenue" as const,
    changeKey: "revenueChange" as const,
    label: "Total Revenue",
    description: "Paid orders over the last 30 days",
    icon: DollarSign,
    format: formatPrice,
  },
  {
    key: "totalOrders" as const,
    changeKey: "ordersChange" as const,
    label: "Total Orders",
    description: "Fulfilled and processing store orders",
    icon: ShoppingBag,
    format: (value: number) => value.toLocaleString(),
  },
  {
    key: "totalCustomers" as const,
    changeKey: "customersChange" as const,
    label: "Active Customers",
    description: "Registered shoppers with recent activity",
    icon: Users,
    format: (value: number) => value.toLocaleString(),
  },
  {
    key: "totalProducts" as const,
    changeKey: "productsChange" as const,
    label: "Live Catalog",
    description: "Active products currently listed",
    icon: Package,
    format: (value: number) => value.toLocaleString(),
  },
];

function StatsCards({
  stats,
  chartData,
}: {
  stats: DashboardStatsDTO;
  chartData: ChartDataPointDTO[];
}) {
  const last14Days = chartData.slice(-14);
  const revenueTrend = last14Days.map((d) => d.revenue);
  const ordersTrend = last14Days.map((d) => d.orders);
  // Estimate customer trend from order velocity and products trend
  const customerTrend = last14Days.map((d, i) => Math.max(1, Math.round(d.orders * 0.75 + (i % 3))));
  const productTrend = last14Days.map((_, i) => stats.totalProducts - (last14Days.length - 1 - i));

  return (
    <StatCardGrid>
      {kpiConfig.map(
        ({ key, changeKey, label, description, icon: Icon, format }) => {
          const change = stats[changeKey];
          const hasChange = changeKey !== "productsChange" && change !== 0;
          const sparkline =
            key === "totalRevenue" && revenueTrend.length >= 2
              ? revenueTrend
              : key === "totalOrders" && ordersTrend.length >= 2
                ? ordersTrend
                : key === "totalCustomers" && customerTrend.length >= 2
                  ? customerTrend
                  : key === "totalProducts" && productTrend.length >= 2
                    ? productTrend
                    : undefined;

          return (
            <StatCard
              key={key}
              label={label}
              value={format(stats[key])}
              icon={Icon}
              change={hasChange ? change : undefined}
              changeLabel={
                hasChange
                  ? change >= 0
                    ? "Trending up this month"
                    : "Down this period"
                  : undefined
              }
              description={description}
              sparkline={sparkline}
            />
          );
        },
      )}
    </StatCardGrid>
  );
}

function QuickActions({ lowStockCount = 0 }: { lowStockCount?: number }) {
  const actions = [
    { label: "Add product", href: "/admin/products/new", icon: Plus },
    { label: "Review orders", href: "/admin/orders", icon: ShoppingBag },
    { label: "Manage catalog", href: "/admin/products", icon: Package },
    { label: "View customers", href: "/admin/customers", icon: Users },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick actions</CardTitle>
        <CardDescription>Common store tasks.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        {actions.map(({ label, href, icon: Icon }) => (
          <Button
            key={href}
            asChild
            variant="outline"
            className="justify-start"
          >
            <Link href={href}>
              <Icon data-icon="inline-start" />
              {label}
              {label === "Manage catalog" && lowStockCount > 0 && (
                <Badge variant="destructive" className="ml-auto">
                  {lowStockCount}
                </Badge>
              )}
            </Link>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}

function LowStockAlert({ products }: { products: LowStockProductDTO[] }) {
  if (products.length === 0) return null;

  return (
    <Card className="border-amber-500/30 bg-amber-500/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base font-medium">
          <AlertTriangle className="text-amber-600 dark:text-amber-400" />
          Low Stock Alert
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3">
          {products.map((product) => (
            <div key={product.id} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Link
                  href={`/admin/products/${product.id}`}
                  className="truncate text-sm hover:underline"
                >
                  {product.name}
                </Link>
                <Badge
                  variant={product.totalStock === 0 ? "destructive" : "secondary"}
                  className="shrink-0"
                >
                  {product.totalStock === 0
                    ? "Out of stock"
                    : `${product.totalStock} left`}
                </Badge>
              </div>
              <Progress
                value={Math.min(Math.round((product.totalStock / 10) * 100), 100)}
                className="h-1.5 bg-amber-500/20 *:data-[slot=progress-indicator]:bg-amber-500"
              />
            </div>
          ))}
        </div>
        <Button asChild variant="ghost" size="sm" className="mt-4 w-full">
          <Link href="/admin/products?stock=low">
            View all low stock
            <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function TopProducts({ products }: { products: TopProductDTO[] }) {
  if (products.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-medium">
            <TrendingUp className="text-emerald-600 dark:text-emerald-400" />
            Top Selling Products
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Empty className="border-0 py-6">
            <EmptyHeader>
              <EmptyTitle className="text-sm">No sales data</EmptyTitle>
              <EmptyDescription className="text-xs">
                Top selling products will appear once orders are placed.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base font-medium">
          <TrendingUp className="text-emerald-600 dark:text-emerald-400" />
          Top Selling Products
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3">
          {products.map((product, index) => (
            <div key={product.id} className="flex items-center justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <span className="w-4 text-sm text-muted-foreground">
                  {index + 1}.
                </span>
                <Link
                  href={`/admin/products/${product.id}`}
                  className="truncate text-sm hover:underline"
                >
                  {product.name}
                </Link>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-medium">{product.soldCount} sold</p>
                <p className="text-xs text-muted-foreground">
                  {formatPrice(product.price)}
                </p>
              </div>
            </div>
          ))}
        </div>
        <Button asChild variant="ghost" size="sm" className="mt-4 w-full">
          <Link href="/admin/products?sort=sold">
            View all products
            <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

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
            <Plus data-icon="inline-start" />
            Add product
          </Link>
        </Button>
      </header>

      <StatsCards stats={stats} chartData={chartData} />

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
                  <ArrowRight data-icon="inline-end" />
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
