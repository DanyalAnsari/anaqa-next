import {
  Empty,
  EmptyMedia,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import { MessageSquare, ShoppingBag, Filter } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ReviewsEmptyStateProps {
  variant?: "initial" | "filtered";
  onClearFilters?: () => void;
  className?: string;
  action?: ReactNode;
}

export function ReviewsEmptyState({
  variant = "initial",
  onClearFilters,
  className,
  action,
}: ReviewsEmptyStateProps) {
  if (variant === "filtered") {
    return (
      <Empty className={cn("min-h-55 py-8", className)}>
        <EmptyMedia variant="icon">
          <Filter className="h-5 w-5" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>No matching reviews</EmptyTitle>
          <EmptyDescription>
            No reviews match your active filter criteria.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          {action ?? (
            onClearFilters && (
              <Button
                variant="outline"
                size="sm"
                onClick={onClearFilters}
                className="mt-1"
              >
                Clear filters
              </Button>
            )
          )}
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <Empty className={className}>
      <EmptyMedia variant="icon">
        <MessageSquare className="h-6 w-6" />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle>No Reviews Yet</EmptyTitle>
        <EmptyDescription>
          After receiving your orders, you can share your experience by leaving a
          review.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        {action ?? (
          <Button asChild className="gap-2">
            <Link href="/shop">
              <ShoppingBag className="h-4 w-4" />
              Start Shopping
            </Link>
          </Button>
        )}
      </EmptyContent>
    </Empty>
  );
}
