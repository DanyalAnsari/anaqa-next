"use client";

import { useTransition } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { addToWishlist } from "@/app/(store)/products/[slug]/_actions/product-actions";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  productId: string;
  className?: string;
}

export function WishlistButton({ productId, className }: WishlistButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    startTransition(async () => {
      const res = await addToWishlist(productId);
      if (res.success) {
        toast.success("Added to your wishlist");
      } else {
        toast.error(res.error ?? "Failed to add to wishlist");
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      aria-label="Save to wishlist"
      className={cn(
        "flex items-center justify-center h-8 w-8 rounded-full bg-background/85 backdrop-blur-md border border-border/40 shadow-xs text-muted-foreground hover:text-red-500 hover:bg-background transition-all duration-200 active:scale-95 disabled:opacity-50",
        className,
      )}
    >
      <Heart className={cn("h-4 w-4 transition-transform", isPending && "scale-90 animate-pulse")} />
    </button>
  );
}
