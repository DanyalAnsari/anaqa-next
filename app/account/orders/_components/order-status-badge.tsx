import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Clock,
  CheckCircle,
  Loader2,
  Truck,
  PackageCheck,
  XCircle,
} from "lucide-react";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

const STATUS_CONFIG: Record<
  OrderStatus,
  {
    label: string;
    className: string;
    icon: React.ElementType;
  }
> = {
  pending: {
    label: "Pending",
    className: "bg-warning/10 text-warning border-warning/30",
    icon: Clock,
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-info/10 text-info border-info/30",
    icon: CheckCircle,
  },
  processing: {
    label: "Processing",
    className: "bg-info/10 text-info border-info/30",
    icon: Loader2,
  },
  shipped: {
    label: "Shipped",
    className: "bg-info/10 text-info border-info/30",
    icon: Truck,
  },
  delivered: {
    label: "Delivered",
    className: "bg-success/10 text-success border-success/30",
    icon: PackageCheck,
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-destructive/10 text-destructive border-destructive/30",
    icon: XCircle,
  },
};

interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
  showIcon?: boolean;
}

export function OrderStatusBadge({
  status,
  className: extraClassName,
  showIcon = true,
}: OrderStatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  if (!config) {
    return (
      <Badge variant="secondary" className={extraClassName}>
        {status}
      </Badge>
    );
  }

  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        "text-xs gap-1 font-medium",
        config.className,
        extraClassName,
      )}
    >
      {showIcon && (
        <Icon
          className={cn("h-3 w-3", status === "processing" && "animate-spin")}
        />
      )}
      {config.label}
    </Badge>
  );
}
