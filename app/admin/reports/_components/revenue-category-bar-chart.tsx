"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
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
import { formatPrice } from "@/lib/utils";

interface RevenueCategoryBarChartProps {
  data: {
    categoryName: string;
    revenue: number;
    itemsSold: number;
  }[];
}

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

export function RevenueCategoryBarChart({ data }: RevenueCategoryBarChartProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Revenue by Category</CardTitle>
        <CardDescription>Sales contribution across top product categories</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-52 items-center justify-center text-sm text-muted-foreground">
            No category revenue data available
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="max-h-[260px] w-full">
            <BarChart
              accessibilityLayer
              data={data}
              layout="vertical"
              margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
            >
              <CartesianGrid horizontal={false} />
              <YAxis
                dataKey="categoryName"
                type="category"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={100}
                className="text-xs"
              />
              <XAxis
                dataKey="revenue"
                type="number"
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value} SAR`}
                className="text-xs"
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    formatter={(val) => (
                      <span className="font-semibold">{formatPrice(Number(val))}</span>
                    )}
                  />
                }
              />
              <Bar
                dataKey="revenue"
                fill="var(--color-revenue, #10b981)"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
