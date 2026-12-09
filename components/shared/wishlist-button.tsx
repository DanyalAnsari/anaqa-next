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
        "flex size-9 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur-sm transition-[color,background-color,transform] duration-200 hover:bg-background hover:text-brand active:scale-95 disabled:opacity-50",
        className,
      )}
    >
      <Heart className={cn("size-4 transition-transform", isPending && "scale-90 animate-pulse")} />
    </button>
  );
}
