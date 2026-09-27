"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
          <ShoppingBag className="h-5 w-5" />
          {cartItemCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
              {cartItemCount > 99 ? "99+" : cartItemCount}
            </Badge>
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>Shopping bag</TooltipContent>
    </Tooltip>
  );
}
