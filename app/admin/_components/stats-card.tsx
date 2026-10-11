import {
  TrendingDown,
  TrendingUp,
  DollarSign,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";
import type { DashboardStats } from "../_lib/data";

interface StatsCardsProps {
  stats: DashboardStats;
}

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

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <section
      className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs sm:grid-cols-2 xl:grid-cols-4 dark:*:data-[slot=card]:bg-card"
      aria-label="Store metrics"
    >
      {kpiConfig.map(
        ({ key, changeKey, label, description, icon: Icon, format }) => {
          const change = stats[changeKey];
          const isPositive = change >= 0;
          const hasChange = changeKey !== "productsChange" && change !== 0;

          return (
            <Card key={key} className="@container/card">
              <CardHeader>
                <CardDescription className="flex items-center gap-1.5 font-medium">
                  <Icon className="size-4 text-muted-foreground" />
                  {label}
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {format(stats[key])}
                </CardTitle>
                <CardAction>
                  {hasChange ? (
                    <Badge variant="outline" className="gap-1 font-mono text-xs">
                      {isPositive ? (
                        <TrendingUp className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <TrendingDown className="size-3.5 text-rose-600 dark:text-rose-400" />
                      )}
                      {isPositive ? `+${change}%` : `-${Math.abs(change)}%`}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground">
                      0%
                    </Badge>
                  )}
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1 pt-0 text-sm">
                <div className="line-clamp-1 flex items-center gap-1.5 font-medium text-xs">
                  {isPositive ? "Trending up this month" : "Down this period"}
                  {isPositive ? (
                    <TrendingUp className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <TrendingDown className="size-3.5 text-rose-600 dark:text-rose-400" />
                  )}
                </div>
                <div className="text-muted-foreground text-xs">{description}</div>
              </CardFooter>
            </Card>
          );
        },
      )}
    </section>
  );
}
