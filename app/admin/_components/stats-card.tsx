import {
  ArrowDownRight,
  ArrowUpRight,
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
    label: "Total revenue",
    description: "All paid orders",
    icon: DollarSign,
    format: formatPrice,
  },
  {
    key: "totalOrders" as const,
    changeKey: "ordersChange" as const,
    label: "Orders",
    description: "All-time orders",
    icon: ShoppingBag,
    format: (value: number) => value.toLocaleString(),
  },
  {
    key: "totalCustomers" as const,
    changeKey: "customersChange" as const,
    label: "Customers",
    description: "Registered shoppers",
    icon: Users,
    format: (value: number) => value.toLocaleString(),
  },
  {
    key: "totalProducts" as const,
    changeKey: "productsChange" as const,
    label: "Active products",
    description: "Available in catalog",
    icon: Package,
    format: (value: number) => value.toLocaleString(),
  },
];

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <section
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      aria-label="Store metrics"
    >
      {kpiConfig.map(
        ({ key, changeKey, label, description, icon: Icon, format }) => {
          const change = stats[changeKey];
          const isPositive = change >= 0;
          const hasChange = changeKey !== "productsChange" && change !== 0;
          return (
            <Card key={key}>
              <CardHeader>
                <CardDescription className="flex items-center gap-2">
                  <Icon />
                  {label}
                </CardDescription>
                <CardTitle className="text-2xl tabular-nums">
                  {format(stats[key])}
                </CardTitle>
                <CardAction>
                  {hasChange && (
                    <Badge variant={isPositive ? "secondary" : "destructive"}>
                      {isPositive ? <ArrowUpRight /> : <ArrowDownRight />}
                      {Math.abs(change)}%
                    </Badge>
                  )}
                </CardAction>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          );
        },
      )}
    </section>
  );
}
