"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Banknote, CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/lib/utils";
import { CouponForm } from "@/app/(store)/cart/_components/coupon-form";
import { placeOrder, type CheckoutState } from "../actions";

type Address = {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};
type Item = {
  id: string;
  productName: string;
  size: string;
  quantity: number;
  price: number;
};

const initialState: CheckoutState = { error: null };

export function CheckoutForm({
  addresses,
  items,
  subtotal,
  discount = 0,
  couponCode = null,
  shipping,
  tax,
  total,
}: {
  addresses: Address[];
  items: Item[];
  subtotal: number;
  discount?: number;
  couponCode?: string | null;
  shipping: number;
  tax: number;
  total: number;
}) {
  const searchParams = useSearchParams();
  const wasCanceled = searchParams.get("canceled") === "true";
  const [state, action, pending] = useActionState(placeOrder, initialState);
  const defaultAddress =
    addresses.find((address) => address.isDefault) ?? addresses[0];

  return (
    <form
      action={action}
      className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16"
    >
      <input type="hidden" name="expectedTotal" value={total.toFixed(2)} />
      <div className="flex flex-col gap-6">
        {wasCanceled && (
          <div className="rounded-sm border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
            Payment was canceled. You can try again or select Cash on delivery.
          </div>
        )}
        <Card>
          <CardHeader>
            <CardTitle>Delivery address</CardTitle>
            <CardDescription>
              Select a saved address for this order.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldSet>
              <FieldLegend className="sr-only">Delivery address</FieldLegend>
              <FieldGroup>
                {addresses.map((address) => (
                  <Field
                    key={address.id}
                    orientation="horizontal"
                    className="cursor-pointer rounded-sm border p-4 transition-colors hover:border-foreground/40 has-[:checked]:border-foreground has-[:checked]:bg-surface-2"
                  >
                    <input
                      id={address.id}
                      name="addressId"
                      type="radio"
                      value={address.id}
                      defaultChecked={address.id === defaultAddress.id}
                      className="size-4 accent-primary"
                    />
                    <FieldContent>
                      <FieldLabel htmlFor={address.id}>
                        {address.label}
                      </FieldLabel>
                      <FieldDescription>
                        {address.fullName} · {address.street}, {address.city},{" "}
                        {address.state} {address.postalCode}
                        <br />
                        {address.phone}
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                ))}
              </FieldGroup>
            </FieldSet>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Method</CardTitle>
            <CardDescription>
              Select your preferred method of payment.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldSet>
              <FieldLegend className="sr-only">Payment method</FieldLegend>
              <FieldGroup>
                <Field
                  orientation="horizontal"
                  className="cursor-pointer rounded-sm border p-4 transition-colors hover:border-foreground/40 has-[:checked]:border-foreground has-[:checked]:bg-surface-2"
                >
                  <input
                    id="card"
                    name="paymentMethod"
                    type="radio"
                    value="card"
                    defaultChecked
                    className="size-4 accent-primary"
                  />
                  <FieldContent>
                    <div className="flex items-center gap-2">
                      <CreditCard className="size-4" />
                      <FieldLabel htmlFor="card" className="font-medium cursor-pointer">
                        Credit / Debit Card (Stripe)
                      </FieldLabel>
                    </div>
                    <FieldDescription>
                      Secure checkout with Visa, Mastercard, Apple Pay, or Google Pay via Stripe.
                    </FieldDescription>
                  </FieldContent>
                </Field>

                <Field
                  orientation="horizontal"
                  className="cursor-pointer rounded-sm border p-4 transition-colors hover:border-foreground/40 has-checked:border-foreground has-checked:bg-surface-2"
                >
                  <input
                    id="cod"
                    name="paymentMethod"
                    type="radio"
                    value="cod"
                    className="size-4 accent-primary"
                  />
                  <FieldContent>
                    <div className="flex items-center gap-2">
                      <Banknote className="size-4 text-muted-foreground" />
                      <FieldLabel htmlFor="cod" className="font-medium cursor-pointer">
                        Cash on delivery
                      </FieldLabel>
                    </div>
                    <FieldDescription>
                      Pay in cash when your package arrives at your doorstep.
                    </FieldDescription>
                  </FieldContent>
                </Field>
              </FieldGroup>
            </FieldSet>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order note</CardTitle>
            <CardDescription>
              Optional instructions for delivery.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              name="note"
              maxLength={500}
              placeholder="e.g. Call when you arrive"
            />
          </CardContent>
        </Card>
      </div>

      <Card className="h-fit border-0 bg-surface-2 lg:sticky lg:top-32">
        <CardHeader>
          <CardTitle className="font-serif text-2xl font-normal">Summary</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 text-sm">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between gap-4">
                <span className="min-w-0">
                  {item.productName}{" "}
                  <span className="text-muted-foreground">
                    · {item.size} × {item.quantity}
                  </span>
                </span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <Separator />
          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span>{shipping ? formatPrice(shipping) : "Free"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">VAT</span>
              <span>{formatPrice(tax)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-brand">
                <span>Discount {couponCode ? `(${couponCode})` : ""}</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <Separator />
            <div className="py-0.5">
              <CouponForm asSection />
            </div>
            <Separator />
            <div className="flex items-baseline justify-between pt-2 font-medium">
              <span>Total</span>
              <span className="price text-xl">{formatPrice(total)}</span>
            </div>
          </div>
          <Field orientation="horizontal">
            <Checkbox id="terms" name="terms" value="on" required />
            <FieldContent>
              <FieldLabel htmlFor="terms">
                I agree to the terms and conditions
              </FieldLabel>
            </FieldContent>
          </Field>
          {state.error && <FieldError>{state.error}</FieldError>}
          <Button type="submit" size="lg" disabled={pending} className="w-full">
                {pending && (
                  <Loader2 data-icon="inline-start" className="animate-spin" />
                )}
                Place order
              </Button>
          <FieldTitle className="justify-center text-muted-foreground">
            <ShieldCheck className="size-4" />
            Secure checkout
          </FieldTitle>
          <Button variant="link" asChild className="mx-auto text-xs">
            <Link href="/cart">Return to bag</Link>
          </Button>
        </CardContent>
      </Card>
    </form>
  );
}
