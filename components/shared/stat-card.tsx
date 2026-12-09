import { type LucideIcon, TrendingDown, TrendingUp } from "lucide-react";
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
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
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
    <div className={cn("flex flex-col bg-card p-5 md:p-6", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {Icon && <Icon className="size-3.5" />}
          {label}
        </p>
        {typeof change === "number" && (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs font-medium tabular-nums",
              !hasChange
                ? "text-muted-foreground"
                : isPositive
                  ? "text-success"
                  : "text-destructive",
            )}
          >
            {hasChange &&
              (isPositive ? (
                <TrendingUp className="size-3.5" />
              ) : (
                <TrendingDown className="size-3.5" />
              ))}
            {isPositive ? `+${change}%` : `-${Math.abs(change)}%`}
          </span>
        )}
      </div>
      <div className="mt-4 flex items-end justify-between gap-4">
        <p className="font-serif text-3xl leading-none tracking-[-0.02em] tabular-nums md:text-4xl">
          {value}
        </p>
        {sparkline && sparkline.length >= 2 && new Set(sparkline).size > 1 && (
          <Sparkline data={sparkline} className="text-foreground/50" />
        )}
      </div>
      {(description || changeLabel) && (
        <p className="mt-4 text-xs text-muted-foreground">
          {changeLabel ? <span className="text-foreground">{changeLabel}. </span> : null}
          {description}
        </p>
      )}
    </div>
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
        "grid grid-cols-1 gap-px overflow-hidden rounded-md border bg-border sm:grid-cols-2 xl:grid-cols-4",
        className
      )}
      aria-label="Store metrics"
    >
      {children}
    </section>
  );
}
