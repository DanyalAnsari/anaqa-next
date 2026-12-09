import { redirect } from "next/navigation";
import { CheckoutForm } from "./_components/checkout-form";
import { getCheckoutData } from "./_lib/queries";
import { requireUserSession } from "@/lib/auth/server";
import { calculateOrderTotals } from "@/lib/checkout";
import { calculateDiscount } from "@/lib/coupons/discount";
import { PageHeader } from "@/components/shared/page-header";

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
    <div className="container-wide pb-20 pt-10 md:pt-14">
      <PageHeader
        size="display"
        eyebrow="Secure checkout"
        title="Checkout"
        description="Review your delivery details and place your order."
        className="mb-10"
      />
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

