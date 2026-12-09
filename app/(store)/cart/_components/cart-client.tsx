"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ShoppingBag, Loader2, ChevronRight, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/utils";
import { calculateOrderTotals, SHIPPING_THRESHOLD } from "@/lib/checkout";
import { CartItemRow } from "./cart-item-row";
import { CouponForm } from "./coupon-form";
import {
  useCartDiscount,
  useCartStore,
  useCartSubtotal,
} from "@/components/providers/cart-store-provider";

interface CartClientProps {
  isAuthenticated: boolean;
}

export function CartClient({ isAuthenticated }: CartClientProps) {
  const [isClearing, startClearTransition] = useTransition();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartSubtotal();
  const discount = useCartDiscount();
  const clearItems = useCartStore((s) => s.clearItems);

  // Empty state
  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <ShoppingBag className="mx-auto mb-6 size-10 text-muted-foreground" strokeWidth={1} />
        <h2 className="mb-3 font-serif text-3xl">Your bag is empty</h2>
        <p className="mx-auto mb-8 max-w-sm text-sm text-muted-foreground">
          Pieces you add will wait for you here.
        </p>
        <Button asChild variant="outline" size="lg">
          <Link href="/shop">
            Explore the shop
            <ArrowRight />
          </Link>
        </Button>
      </div>
    );
  }

  const { shipping, tax, total } = calculateOrderTotals(subtotal, discount);

  const handleClearCart = () => {
    startClearTransition(async () => {
      const result = await clearItems();
      if (result.success) {
        toast.success("Cart cleared");
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
      {/* Cart Items */}
      <div className="lg:col-span-8">
        <div>
          {/* Clear cart button */}
          <div className="mb-2 flex items-center justify-between border-b pb-3">
            <p className="eyebrow">Pieces</p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto px-0 text-xs text-muted-foreground hover:bg-transparent hover:text-destructive"
                  disabled={isClearing}
                >
                  {isClearing && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Clear bag
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear your bag?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Every piece will be removed from your bag. This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleClearCart}
                    className="bg-destructive text-white hover:bg-destructive/90"
                  >
                    Clear bag
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          <div className="divide-y border-b">
            {items.map((item) => (
              <div key={item.id} className="py-6">
                <CartItemRow item={item} variant="page" />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <Link
            href="/shop"
            className="link-underline inline-flex items-center pb-0.5 text-[12px] font-medium uppercase tracking-[0.16em]"
          >
            <ChevronRight className="mr-1 size-3.5 rotate-180" />
            Continue shopping
          </Link>
        </div>
      </div>

      {/* Order Summary */}
      <div className="lg:col-span-4">
        <div className="space-y-5 bg-surface-2 p-6 md:p-8 lg:sticky lg:top-32">
          <h2 className="font-serif text-2xl">Summary</h2>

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
            {shipping > 0 && (
              <p className="text-xs text-muted-foreground">
                Free shipping on orders over {formatPrice(SHIPPING_THRESHOLD)}
              </p>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">VAT (15%)</span>
              <span>{formatPrice(tax)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-brand">
                <span>Discount</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <Separator />
            <div className="py-1">
              <CouponForm />
            </div>
            <Separator />
            <div className="flex items-baseline justify-between pt-1 font-medium">
              <span>Total</span>
              <span className="price text-xl">{formatPrice(total)}</span>
            </div>
          </div>

          <Button asChild className="w-full" size="lg">
                <Link href={isAuthenticated ? "/checkout" : "/auth/sign-in?callbackUrl=/checkout"}>
                  {isAuthenticated ? "Checkout" : "Sign in to checkout"}
                  <ArrowRight />
                </Link>
              </Button>

          <p className="text-xs text-center text-muted-foreground">
            Secure payment with Stripe
          </p>
        </div>
      </div>
    </div>
  );
}
