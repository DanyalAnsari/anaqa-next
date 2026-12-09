import { Badge } from "@/components/ui/badge";
import {
  Clock,
  CheckCircle,
  Package,
  Truck,
  PackageCheck,
  XCircle,
} from "lucide-react";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

type BadgeVariant = "warning" | "info" | "brand" | "success" | "destructive";

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; variant: BadgeVariant; icon: React.ElementType }
> = {
  pending: { label: "Pending", variant: "warning", icon: Clock },
  confirmed: { label: "Confirmed", variant: "info", icon: CheckCircle },
  processing: { label: "Processing", variant: "info", icon: Package },
  shipped: { label: "Shipped", variant: "brand", icon: Truck },
  delivered: { label: "Delivered", variant: "success", icon: PackageCheck },
  cancelled: { label: "Cancelled", variant: "destructive", icon: XCircle },
};

interface OrderStatusBadgeProps {
  status: OrderStatus | (string & {});
  className?: string;
  showIcon?: boolean;
}

export function OrderStatusBadge({
  status,
  className: extraClassName,
  showIcon = true,
}: OrderStatusBadgeProps) {
  const config = STATUS_CONFIG[status as OrderStatus];

  if (!config) {
    return (
      <Badge variant="secondary" className={extraClassName}>
        {status}
      </Badge>
    );
  }

  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className={extraClassName}>
      {showIcon && (
        <Icon />
      )}
      {config.label}
    </Badge>
  );
}
