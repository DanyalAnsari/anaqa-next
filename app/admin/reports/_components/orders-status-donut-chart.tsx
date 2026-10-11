"use client";

import { Pie, PieChart, Cell } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const COLORS = [
  "#3b82f6", // blue
  "#10b981", // emerald
  "#f59e0b", // amber
  "#8b5cf6", // purple
  "#ec4899", // pink
  "#64748b", // slate
];

interface OrdersDonutProps {
  data: {
    status: string;
    count: number;
    percentage: number;
  }[];
}

export function OrdersStatusDonutChart({ data }: OrdersDonutProps) {
  const chartConfig = data.reduce<ChartConfig>((acc, item, index) => {
    acc[item.status] = {
      label: item.status.charAt(0).toUpperCase() + item.status.slice(1),
      color: COLORS[index % COLORS.length],
    };
    return acc;
  }, {});

  const chartData = data.map((d, index) => ({
    name: d.status,
    value: d.count,
    fill: COLORS[index % COLORS.length],
  }));

  const totalOrders = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-start pb-0">
        <CardTitle className="text-base font-semibold">Orders by Fulfillment Status</CardTitle>
        <CardDescription>Distribution of active and fulfilled orders</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-4">
        {totalOrders === 0 ? (
          <div className="flex h-52 items-center justify-center text-sm text-muted-foreground">
            No order status data available
          </div>
        ) : (
          <>
            <ChartContainer
              config={chartConfig}
              className="mx-auto aspect-square max-h-[220px]"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={80}
                  strokeWidth={2}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              {data.map((item, index) => (
                <div key={item.status} className="flex items-center gap-1.5">
                  <span
                    className="size-2 rounded-full shrink-0"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="capitalize text-muted-foreground truncate">
                    {item.status}
                  </span>
                  <span className="font-medium ml-auto">{item.count}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
