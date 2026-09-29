"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/components/shared/product-card";
import { removeFromWishlist } from "../_lib/actions";
import type { WishlistItemDTO } from "../_lib/dto";

interface WishlistProductCardProps {
  item: WishlistItemDTO;
}

export function WishlistProductCard({ item }: WishlistProductCardProps) {
  const [isRemoving, startRemoveTransition] = useTransition();
  const { product } = item;

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    startRemoveTransition(async () => {
      const result = await removeFromWishlist(item.productId);
      if (result.success) {
        toast.success("Removed from wishlist");
      } else {
        toast.error(result.error);
      }
    });
  };

  const productData = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    comparePrice: product.comparePrice,
    averageRating: product.averageRating,
    reviewCount: product.reviewCount,
    totalStock: product.totalStock,
    image: {
      filePath: product.image?.filePath ?? "",
      altText: product.image?.altText ?? product.name,
    },
  };

  return (
    <div className="group relative">
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "absolute top-2 right-2 z-20 h-8 w-8 rounded-full",
          "bg-background/80 backdrop-blur-sm shadow-sm",
          "opacity-0 group-hover:opacity-100 transition-opacity",
          "hover:bg-destructive/10 hover:text-destructive",
        )}
        onClick={handleRemove}
        disabled={isRemoving}
      >
        {isRemoving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <X className="h-4 w-4" />
        )}
        <span className="sr-only">Remove from wishlist</span>
      </Button>

      <ProductCard product={productData} />
    </div>
  );
}
