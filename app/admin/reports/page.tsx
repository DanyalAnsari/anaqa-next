import {
  Package,
  Layers,
  AlertTriangle,
  XCircle,
  CreditCard,
  Clock,
  RotateCcw,
  TrendingUp,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatCard, StatCardGrid } from "@/components/shared/stat-card";
import { formatPrice } from "@/lib/utils";
import { getReportStats, getRevenueChartData } from "../_lib/queries";
import { ChartAreaInteractive } from "../_components/chart-area-interactive";
import { OrdersStatusDonutChart } from "./_components/orders-status-donut-chart";
import { RevenueCategoryBarChart } from "./_components/revenue-category-bar-chart";

export default async function AdminReportsPage() {
  const [report, chartData] = await Promise.all([
    getReportStats(),
    getRevenueChartData(),
  ]);

  const last14Days = chartData.slice(-14);
  const revenueTrend = last14Days.map((d) => d.revenue);
  const ordersTrend = last14Days.map((d) => d.orders);

  return (
    <div className="@container/main mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Store Reports & Analytics</h1>
        <p className="text-muted-foreground text-sm">
          Comprehensive real-time reporting on inventory valuation, transactions, payment gateways, and category revenues.
        </p>
      </header>

      {/* Top Level Financial & Stock Valuation KPIs */}
      <StatCardGrid>
        <StatCard
          label="Total Realized Revenue"
          value={formatPrice(report.payments.paidTotal)}
          icon={TrendingUp}
          description={`${report.payments.paidCount} successfully settled orders`}
          sparkline={revenueTrend}
        />
        <StatCard
          label="Current Stock Valuation"
          value={formatPrice(report.inventory.stockValuation)}
          icon={Package}
          description={`${report.inventory.totalUnitsInStock.toLocaleString()} total units across ${report.inventory.totalProducts} products`}
        />
        <StatCard
          label="Pending / Unsettled"
          value={formatPrice(report.payments.pendingTotal)}
          icon={Clock}
          description={`${report.payments.pendingCount} orders awaiting customer payment`}
          sparkline={ordersTrend}
        />
        <StatCard
          label="Refunds & Returns"
          value={formatPrice(report.payments.refundedTotal)}
          icon={RotateCcw}
          description={`${report.payments.refundedCount} transactions refunded`}
        />
      </StatCardGrid>

      {/* Historical Revenue & Orders Area Chart */}
      <ChartAreaInteractive data={chartData} />

      {/* Categorical & Distribution Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueCategoryBarChart data={report.revenueByCategory} />
        <OrdersStatusDonutChart data={report.ordersByStatus} />
      </div>

      {/* Inventory & Stock Health Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Layers className="size-4 text-primary" />
              Inventory & Catalog Health
            </CardTitle>
            <CardDescription>Live breakdown of inventory stock distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="rounded-lg border p-3.5 space-y-1">
                <p className="text-xs text-muted-foreground">Active Products</p>
                <p className="text-xl font-bold">{report.inventory.totalProducts}</p>
                <p className="text-2xs text-muted-foreground">Catalog items</p>
              </div>
              <div className="rounded-lg border p-3.5 space-y-1">
                <p className="text-xs text-muted-foreground">Total Variants</p>
                <p className="text-xl font-bold">{report.inventory.totalVariants}</p>
                <p className="text-2xs text-muted-foreground">SKUs & sizes</p>
              </div>
              <div className="rounded-lg border p-3.5 space-y-1">
                <p className="text-xs text-muted-foreground">Stock Volume</p>
                <p className="text-xl font-bold">{report.inventory.totalUnitsInStock}</p>
                <p className="text-2xs text-muted-foreground">Units in store</p>
              </div>
              <div className="rounded-lg border p-3.5 space-y-1 bg-amber-500/5 border-amber-500/20">
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="size-3.5 text-amber-600" />
                  <p className="text-xs font-medium text-amber-700 dark:text-amber-400">Low Stock</p>
                </div>
                <p className="text-xl font-bold text-amber-700 dark:text-amber-400">
                  {report.inventory.lowStockCount}
                </p>
                <p className="text-2xs text-muted-foreground">10 or fewer left</p>
              </div>
              <div className="rounded-lg border p-3.5 space-y-1 bg-destructive/5 border-destructive/20">
                <div className="flex items-center gap-1.5">
                  <XCircle className="size-3.5 text-destructive" />
                  <p className="text-xs font-medium text-destructive">Out of Stock</p>
                </div>
                <p className="text-xl font-bold text-destructive">
                  {report.inventory.outOfStockCount}
                </p>
                <p className="text-2xs text-muted-foreground">Replenishment needed</p>
              </div>
              <div className="rounded-lg border p-3.5 space-y-1">
                <p className="text-xs text-muted-foreground">Valuation</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 truncate">
                  {formatPrice(report.inventory.stockValuation)}
                </p>
                <p className="text-2xs text-muted-foreground">Estimated retail value</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Gateways Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <CreditCard className="size-4 text-primary" />
              Payment Channels & Gateway Performance
            </CardTitle>
            <CardDescription>Processed revenue partitioned by payment instrument</CardDescription>
          </CardHeader>
          <CardContent className="px-0 sm:px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Payment Method</TableHead>
                  <TableHead className="text-center">Orders Count</TableHead>
                  <TableHead className="text-right">Total Settled</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.revenueByPaymentMethod.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-6">
                      No payment gateway records recorded
                    </TableCell>
                  </TableRow>
                ) : (
                  report.revenueByPaymentMethod.map((item) => (
                    <TableRow key={item.method}>
                      <TableCell className="font-medium capitalize">
                        <div className="flex items-center gap-2">
                          <CreditCard className="size-3.5 text-muted-foreground" />
                          <span>{item.method.replace("_", " ")}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">{item.orders}</TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatPrice(item.revenue)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
