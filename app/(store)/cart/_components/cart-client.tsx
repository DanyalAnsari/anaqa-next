"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Magnet } from "@/components/ui/magnet";
import { StarBorder } from "@/components/ui/star-border";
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
import {
  useCartStore,
  useCartSubtotal,
} from "@/components/providers/cart-store-provider";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface CartClientProps {
  isAuthenticated: boolean;
}

export function CartClient({ isAuthenticated }: CartClientProps) {
  const [isClearing, startClearTransition] = useTransition();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartSubtotal();
  const couponCode = useCartStore((s) => s.couponCode);
  const clearItems = useCartStore((s) => s.clearItems);

  // Empty / unauthenticated state
  if (!isAuthenticated || items.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary flex items-center justify-center">
          <ShoppingBag className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-medium mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
          {isAuthenticated
            ? "Add some items to your cart to get started."
            : "Sign in to view your cart."}
        </p>
        <Button asChild className="rounded-full">
          <Link href={isAuthenticated ? "/shop" : "/auth/sign-in"}>
            {isAuthenticated ? "Start Shopping" : "Sign In"}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  const { shipping, tax, total } = calculateOrderTotals(subtotal);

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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Cart Items */}
      <div className="lg:col-span-2">
        <div className="bg-card border rounded-2xl p-4 md:p-6 shadow-xs">
          {/* Clear cart button */}
          <div className="flex justify-end mb-4">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground"
                  disabled={isClearing}
                >
                  {isClearing && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Clear Cart
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear Cart?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will remove all items from your cart. This action
                    cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleClearCart}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Clear Cart
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[45%]">Product</TableHead>
                <TableHead className="w-[15%]">Price</TableHead>
                <TableHead className="w-[20%]">Quantity</TableHead>
                <TableHead className="w-[15%]">Total</TableHead>
                <TableHead className="w-[5%]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <CartItemRow key={item.id} item={item} variant="page" />
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="mt-6">
          <Link
            href="/shop"
            className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center"
          >
            <ChevronRight className="h-4 w-4 mr-1 rotate-180" />
            Continue Shopping
          </Link>
        </div>
      </div>

      {/* Order Summary */}
      <div className="lg:col-span-1">
        <div className="bg-card border rounded-2xl p-6 lg:sticky lg:top-24 space-y-4 shadow-xs">
          <h2
            className="text-lg font-medium tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Order Summary
          </h2>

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
            {shipping > 0 && (
              <p className="text-xs text-muted-foreground">
                Free shipping on orders over {formatPrice(SHIPPING_THRESHOLD)}
              </p>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">VAT (15%)</span>
              <span>{formatPrice(tax)}</span>
            </div>
            {couponCode && (
              <div className="flex justify-between text-green-600">
                <span>Coupon: {couponCode}</span>
                <span>Applied</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between font-semibold text-base pt-1">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <Magnet padding={50} magnetStrength={3} className="w-full">
            <StarBorder
              as="div"
              color="rgba(212, 175, 55, 0.85)"
              trailColor="rgba(212, 175, 55, 0.25)"
              duration={4000}
              className="w-full rounded-full p-0 overflow-hidden"
            >
              <Button asChild className="w-full h-12 rounded-full" size="lg">
                <Link href="/checkout">
                  Proceed to Checkout
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </StarBorder>
          </Magnet>

          <p className="text-xs text-center text-muted-foreground">
            Taxes and shipping calculated at checkout
          </p>
        </div>
      </div>
    </div>
  );
}
