import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { CheckoutForm } from "./_components/checkout-form";
import { address } from "@/database/schemas";
import { db } from "@/database";
import { getCartData } from "@/database/data/cart";
import { getServerSession } from "@/lib/actions";
import { calculateOrderTotals } from "@/lib/checkout";

export default async function CheckoutPage() {
  const session = await getServerSession();
  if (!session?.user) redirect("/auth/sign-in?callbackUrl=/checkout");

  const [cartData, addresses] = await Promise.all([
    getCartData(session.user.id),
    db
      .select()
      .from(address)
      .where(eq(address.userId, session.user.id))
      .orderBy(desc(address.isDefault), asc(address.createdAt)),
  ]);
  if (!cartData.items.length) redirect("/cart");
  if (!addresses.length) redirect("/account/addresses");

  const subtotal = cartData.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const { shipping, tax, total } = calculateOrderTotals(subtotal);

  return (
    <div className="container-wide py-8 md:py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-medium">Checkout</h1>
        <p className="mt-2 text-muted-foreground">
          Review your delivery details and place your order.
        </p>
      </div>
      <CheckoutForm
        addresses={addresses}
        items={cartData.items}
        subtotal={subtotal}
        shipping={shipping}
        tax={tax}
        total={total}
      />
    </div>
  );
}
