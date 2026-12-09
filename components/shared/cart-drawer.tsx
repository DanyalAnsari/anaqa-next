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
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle className="flex items-baseline gap-3 font-serif text-2xl font-normal">
            Your bag
            {itemCount > 0 && (
              <span className="font-sans text-xs text-muted-foreground tabular-nums">
                {itemCount} {itemCount === 1 ? "piece" : "pieces"}
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <EmptyState
            title="Your bag is empty"
            description="Pieces you add will be kept here while you browse."
            actionLabel="Explore the shop"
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
            <div className="space-y-5 border-t bg-surface-2 p-6">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>
                    {shipping === 0 ? (
                      <span className="text-success">Free</span>
                    ) : (
                      formatPrice(shipping)
                    )}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-brand">
                    <span>Discount</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <Separator />
                <div className="py-0.5">
                  <CouponForm variant="drawer" />
                </div>
                <Separator />
                <div className="flex items-baseline justify-between pt-1 font-medium">
                  <span>Estimated Total</span>
                  <span className="price text-lg">{formatPrice(total)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button size="lg" className="w-full" onClick={closeDrawer} asChild>
                  <Link href={isAuthenticated ? "/checkout" : "/auth/sign-in?callbackUrl=/checkout"}>
                    {isAuthenticated ? "Checkout" : "Sign in to Checkout"}
                    <ArrowRight />
                  </Link>
                </Button>
                <Button variant="link" className="mx-auto text-xs" onClick={closeDrawer} asChild>
                  <Link href="/cart">View full bag</Link>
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
      <ShoppingBag className="mb-6 size-10 text-muted-foreground" strokeWidth={1} />
      <h3 className="mb-2 font-serif text-2xl">{title}</h3>
      <p className="mb-8 max-w-xs text-center text-sm text-muted-foreground">{description}</p>
      <Button onClick={action} asChild variant="outline">
        <Link href={actionHref}>
          {actionLabel}
          <ArrowRight />
        </Link>
      </Button>
    </div>
  );
};
