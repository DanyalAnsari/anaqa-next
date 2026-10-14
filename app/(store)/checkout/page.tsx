import { redirect } from "next/navigation";
import { CheckoutForm } from "./_components/checkout-form";
import { getCheckoutData } from "./_lib/queries";
import { getServerSession } from "@/lib/auth/server";
import { calculateOrderTotals } from "@/lib/checkout";
import { ShinyText } from "@/components/ui/shiny-text";

export default async function CheckoutPage() {
  const session = await getServerSession();
  if (!session?.user) redirect("/auth/sign-in?callbackUrl=/checkout");

  const { cartData, addresses, appliedCoupon } = await getCheckoutData(session.user.id);
  if (!cartData.items.length) redirect("/cart");
  if (!addresses.length) redirect("/account/addresses");

  const subtotal = cartData.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  let discount = 0;
  if (appliedCoupon) {
    const minPurchase = appliedCoupon.minimumPurchase ? Number(appliedCoupon.minimumPurchase) : 0;
    if (subtotal >= minPurchase) {
      if (appliedCoupon.discountType === "percentage") {
        const rawDiscount = (subtotal * Number(appliedCoupon.discountValue)) / 100;
        const maxDiscount = appliedCoupon.maximumDiscount ? Number(appliedCoupon.maximumDiscount) : Infinity;
        discount = Math.min(rawDiscount, maxDiscount, subtotal);
      } else {
        discount = Math.min(Number(appliedCoupon.discountValue), subtotal);
      }
    }
  }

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
        couponCode={appliedCoupon?.code ?? null}
        shipping={shipping}
        tax={tax}
        total={total}
      />
    </div>
  );
}

