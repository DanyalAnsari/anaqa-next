import { redirect } from "next/navigation";
import { CheckoutForm } from "./_components/checkout-form";
import { getCheckoutData } from "./_lib/queries";
import { requireUserSession } from "@/lib/auth/server";
import { calculateOrderTotals } from "@/lib/checkout";
import { calculateDiscount } from "@/lib/coupons/discount";
import { ShinyText } from "@/components/ui/shiny-text";

export default async function CheckoutPage() {
  const session = await requireUserSession("/auth/sign-in?callbackUrl=/checkout");

  const { cartData, addresses } = await getCheckoutData(session.user.id);
  if (!cartData.items.length) redirect("/cart");
  if (!addresses.length) redirect("/account/addresses");

  const subtotal = cartData.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const discount = calculateDiscount(cartData.coupon, subtotal);
  const { shipping, tax, total } = calculateOrderTotals(subtotal, discount);

  return (
    <div className="container-wide py-8 md:py-12 animate-in fade-in duration-500">
      <div className="mb-8 border-b pb-6">
        <h1
          className="text-3xl font-normal tracking-tight"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          <ShinyText text="Checkout" shineColor="rgba(212, 175, 55, 0.95)" />
        </h1>
        <p className="mt-2 text-muted-foreground text-sm">
          Review your delivery details and place your order.
        </p>
      </div>
      <CheckoutForm
        addresses={addresses}
        items={cartData.items}
        subtotal={subtotal}
        discount={discount}
        couponCode={cartData.couponCode}
        shipping={shipping}
        tax={tax}
        total={total}
      />
    </div>
  );
}

