"use client";

import { useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, Loader2, Package } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/components/providers/cart-store-provider";
import type { CartItemData } from "../_lib/types";

interface CartItemRowProps {
  item: CartItemData;
  variant?: "page" | "drawer";
}

export function CartItemRow({ item, variant = "page" }: CartItemRowProps) {
  const [isUpdating, startUpdateTransition] = useTransition();
  const [isRemoving, startRemoveTransition] = useTransition();
  const updateItemQuantity = useCartStore((s) => s.updateItemQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const imageUrl = item.imageFilePath ?? null;

  const handleUpdateQuantity = (newQuantity: number) => {
    if (newQuantity < 1 || newQuantity > item.currentStock) return;

    startUpdateTransition(async () => {
      const result = await updateItemQuantity(item.id, newQuantity);
      if (!result.success && result.error) {
        toast.error(result.error);
      }
    });
  };

  const handleRemove = () => {
    startRemoveTransition(async () => {
      const result = await removeItem(item.id);
      if (result.success) {
        toast.success("Item removed");
      } else if (result.error) {
        toast.error(result.error);
      }
    });
  };

  const isBusy = isUpdating || isRemoving;
  const lineTotal = item.price * item.quantity;
  const isDrawer = variant === "drawer";

  return (
    <div
      className={cn(
        "flex gap-4 py-4",
        isBusy && "opacity-60 pointer-events-none",
      )}
    >
      {/* Image */}
      <Link href={`/products/${item.productSlug}`} className="shrink-0">
        <div
          className={cn(
            "bg-secondary rounded-xl overflow-hidden shadow-xs",
            isDrawer ? "w-16 h-20" : "w-24 h-32 md:w-28 md:h-36",
          )}
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={item.imageAlt}
              width={isDrawer ? 64 : 128}
              height={isDrawer ? 80 : 160}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="h-6 w-6 text-muted-foreground/20" />
            </div>
          )}
        </div>
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <Link
          href={`/products/${item.productSlug}`}
          className={cn(
            "font-medium hover:text-primary transition-colors line-clamp-2",
            isDrawer ? "text-xs" : "text-sm",
          )}
        >
          {item.productName}
        </Link>
        <p
          className={cn(
            "text-muted-foreground mt-0.5",
            isDrawer ? "text-xs" : "text-sm",
          )}
        >
          Size: {item.size}
        </p>
        <p
          className={cn("font-medium mt-0.5", isDrawer ? "text-xs" : "text-sm")}
        >
          {formatPrice(item.price)}
        </p>

        {/* Quantity Controls */}
        <div className="flex items-center gap-2 mt-2">
          <div className="flex items-center border border-border/80 rounded-full p-0.5 bg-secondary/20">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Decrease quantity for ${item.productName}`}
              className={cn(
                "rounded-full touch-manipulation",
                isDrawer ? "h-8 w-8" : "h-8 w-8",
              )}
              onClick={() => handleUpdateQuantity(item.quantity - 1)}
              disabled={isBusy || item.quantity <= 1}
            >
              <Minus className="h-3.5 w-3.5" />
            </Button>
            <div
              className={cn(
                "flex items-center justify-center font-medium",
                isDrawer ? "w-8 h-8 text-xs" : "w-10 h-8 text-sm",
              )}
            >
              {isUpdating ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                item.quantity
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Increase quantity for ${item.productName}`}
              className={cn(
                "rounded-full touch-manipulation",
                isDrawer ? "h-8 w-8" : "h-8 w-8",
              )}
              onClick={() => handleUpdateQuantity(item.quantity + 1)}
              disabled={isBusy || item.quantity >= item.currentStock}
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            aria-label={`Remove ${item.productName} from cart`}
            className={cn(
              "text-muted-foreground hover:text-destructive rounded-full touch-manipulation",
              isDrawer ? "h-8 w-8" : "h-8 w-8",
            )}
            onClick={handleRemove}
            disabled={isBusy}
          >
            {isRemoving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>

        {item.currentStock > 0 && item.currentStock <= 3 && (
          <p className="text-xs text-orange-600 mt-1.5">
            Only {item.currentStock} left
          </p>
        )}
      </div>

      {/* Line Total */}
      {!isDrawer && (
        <div className="text-right shrink-0">
          <p className="font-semibold text-sm">{formatPrice(lineTotal)}</p>
        </div>
      )}
    </div>
  );
}
