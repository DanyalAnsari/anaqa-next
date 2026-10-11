"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { MoreHorizontal, Eye } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { RecentOrderDTO } from "../_lib/dto";

const statusVariants: Record<
  RecentOrderDTO["status"],
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "secondary",
  confirmed: "outline",
  processing: "outline",
  shipped: "default",
  delivered: "default",
  cancelled: "destructive",
};

const paymentVariants: Record<
  RecentOrderDTO["paymentStatus"],
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "secondary",
  paid: "default",
  failed: "destructive",
  refunded: "outline",
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export const columns: ColumnDef<RecentOrderDTO>[] = [
  {
    accessorKey: "orderNumber",
    header: "Order",
    cell: ({ row }) => (
      <Link
        href={`/admin/orders/${row.original.id}`}
        className="font-medium hover:underline"
      >
        {row.getValue("orderNumber")}
      </Link>
    ),
  },
  {
    accessorKey: "customerName",
    header: "Customer",
    cell: ({ row }) => (
      <HoverCard>
        <HoverCardTrigger asChild>
          <div className="cursor-pointer">
            <p className="font-medium hover:underline">
              {row.original.customerName}
            </p>
            <p className="text-xs text-muted-foreground">
              {row.original.customerEmail}
            </p>
          </div>
        </HoverCardTrigger>
        <HoverCardContent className="w-64" align="start">
          <div className="flex flex-col gap-1.5">
            <h4 className="text-sm font-semibold">
              {row.original.customerName}
            </h4>
            <p className="text-xs text-muted-foreground">
              {row.original.customerEmail}
            </p>
            <div className="mt-2 flex items-center justify-between border-t pt-2 text-xs text-muted-foreground">
              <span>Items in order:</span>
              <span className="font-medium text-foreground">
                {row.original.itemsCount}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Order total:</span>
              <span className="font-medium text-foreground">
                {formatPrice(row.original.total)}
              </span>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {formatDate(row.original.createdAt)}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge
        variant={statusVariants[row.original.status]}
        className="capitalize"
      >
        {row.original.status}
      </Badge>
    ),
  },
  {
    accessorKey: "paymentStatus",
    header: "Payment",
    cell: ({ row }) => (
      <Badge
        variant={paymentVariants[row.original.paymentStatus]}
        className="capitalize"
      >
        {row.original.paymentStatus}
      </Badge>
    ),
  },
  {
    accessorKey: "itemsCount",
    header: "Items",
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {row.getValue("itemsCount")}
      </span>
    ),
  },
  {
    accessorKey: "total",
    header: () => <div className="text-right">Total</div>,
    cell: ({ row }) => (
      <div className="text-right font-medium">
        {formatPrice(row.original.total)}
      </div>
    ),
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem asChild>
              <Link href={`/admin/orders/${row.original.id}`}>
                <Eye />
                View Details
              </Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];
