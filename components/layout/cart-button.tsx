"use client";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ShoppingBag } from "lucide-react";
import {
  useCartItemsCount,
  useCartStore,
} from "@/components/providers/cart-store-provider";

export function CartButton() {
  const openCartDrawer = useCartStore((s) => s.openDrawer);
  const cartItemCount = useCartItemsCount();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Shopping bag"
          className="relative"
          onClick={openCartDrawer}
        >
          <ShoppingBag className="size-[18px]" strokeWidth={1.5} />
          {cartItemCount > 0 && (
            <span className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-medium leading-none text-brand-foreground tabular-nums">
              {cartItemCount > 99 ? "99+" : cartItemCount}
            </span>
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>Shopping bag</TooltipContent>
    </Tooltip>
  );
}
