import { type LucideIcon, TrendingDown, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  change?: number;
  changeLabel?: string;
  sparkline?: number[];
  className?: string;
}

function Sparkline({
  data,
  className,
}: {
  data: number[];
  className?: string;
}) {
  if (data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 80;
  const height = 24;
  const padding = 2;

  const points = data
    .map((val, idx) => {
      const x = padding + (idx / (data.length - 1)) * (width - padding * 2);
      const y =
        height -
        padding -
        ((val - min) / range) * (height - padding * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const isUp = data[data.length - 1] >= data[0];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cn("overflow-visible shrink-0", className)}
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          isUp
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-rose-600 dark:text-rose-400"
        )}
        points={points}
      />
    </svg>
  );
}

export function StatCard({
  label,
  value,
  description,
  icon: Icon,
  change,
  changeLabel,
  sparkline,
  className,
}: StatCardProps) {
  const hasChange = typeof change === "number" && change !== 0;
  const isPositive = typeof change === "number" && change >= 0;

  return (
    <Card
      className={cn(
        "@container/card bg-linear-to-t from-primary/5 to-card shadow-xs dark:bg-card",
        className
      )}
    >
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardDescription className="flex items-center gap-1.5 font-medium">
            {Icon && <Icon className="size-4 text-muted-foreground" />}
            {label}
          </CardDescription>
          {sparkline && sparkline.length >= 2 && (
            <Sparkline data={sparkline} />
          )}
        </div>
        <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
          {value}
        </CardTitle>
        {typeof change === "number" && (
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
        )}
      </CardHeader>
      {(description || changeLabel) && (
        <CardFooter className="flex-col items-start gap-1 pt-0 text-sm">
          {changeLabel ? (
            <div className="line-clamp-1 flex items-center gap-1.5 font-medium text-xs">
              {changeLabel}
              {typeof change === "number" && hasChange && (
                isPositive ? (
                  <TrendingUp className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <TrendingDown className="size-3.5 text-rose-600 dark:text-rose-400" />
                )
              )}
            </div>
          ) : null}
          {description && (
            <div className="text-muted-foreground text-xs">{description}</div>
          )}
        </CardFooter>
      )}
    </Card>
  );
}

export function StatCardGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4",
        className
      )}
      aria-label="Store metrics"
    >
      {children}
    </section>
  );
}
