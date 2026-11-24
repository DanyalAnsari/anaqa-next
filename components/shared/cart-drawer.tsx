"use client";

import Link from "next/link";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { calculateOrderTotals } from "@/lib/checkout";
import { CartItemRow } from "@/app/(store)/cart/_components/cart-item-row";
import { CouponForm } from "@/app/(store)/cart/_components/coupon-form";
import {
  useCartDiscount,
  useCartItemsCount,
  useCartStore,
  useCartSubtotal,
} from "@/components/providers/cart-store-provider";

interface CartDrawerProps {
  isAuthenticated: boolean;
}

export function CartDrawer({ isAuthenticated }: CartDrawerProps) {
  const isOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const items = useCartStore((s) => s.items);
  const setOpen = (open: boolean) => {
    if (!open) closeDrawer();
  };

  const itemCount = useCartItemsCount();
  const subtotal = useCartSubtotal();
  const discount = useCartDiscount();
  const { shipping, total } = calculateOrderTotals(subtotal, discount);

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col p-0">
        <SheetHeader className="px-6 py-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Shopping Bag
            {itemCount > 0 && (
              <span className="text-sm font-normal text-muted-foreground">
                ({itemCount} {itemCount === 1 ? "item" : "items"})
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <EmptyState
            title="Your bag is empty"
            description="Looks like you haven't added any items yet."
            actionLabel="Start Shopping"
            actionHref="/shop"
            action={closeDrawer}
          />
        ) : (
          <>
            {/* Cart Items */}
            <ScrollArea className="flex-1 px-6">
              <div className="divide-y">
                {items.map((item) => (
                  <CartItemRow key={item.id} item={item} variant="drawer" />
                ))}
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="border-t p-6 space-y-4 bg-background">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>
                    {shipping === 0 ? (
                      <span className="text-green-600">Free</span>
                    ) : (
                      formatPrice(shipping)
                    )}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Discount</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <Separator />
                <div className="py-0.5">
                  <CouponForm variant="drawer" />
                </div>
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Estimated Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 rounded-full"
                  onClick={closeDrawer}
                  asChild
                >
                  <Link href="/cart">View Cart</Link>
                </Button>
                <Button className="flex-1 rounded-full" onClick={closeDrawer} asChild>
                  <Link href={isAuthenticated ? "/checkout" : "/auth/sign-in?callbackUrl=/checkout"}>
                    {isAuthenticated ? "Checkout" : "Sign in to Checkout"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  action: () => void;
  actionLabel: string;
  actionHref: string;
}

const EmptyState = ({
  title,
  description,
  action,
  actionLabel,
  actionHref,
}: EmptyStateProps) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6">
      <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mb-4">
        <ShoppingBag className="h-10 w-10 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-medium mb-2">{title}</h3>
      <p className="text-muted-foreground text-center mb-6">{description}</p>
      <Button onClick={action} asChild className="rounded-full">
        <Link href={actionHref}>
          {actionLabel}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
};
