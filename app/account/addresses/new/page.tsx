import { requireUserSession } from "@/lib/auth/server";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddressForm } from "../_components/address-form";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Add New Address | Anaqa",
  description: "Add a new delivery address to your account.",
};

export default async function NewAddressPage() {
  await requireUserSession("/auth/sign-in");

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-2 -ml-2 text-muted-foreground gap-1.5">
          <Link href="/account/addresses">
            <ArrowLeft className="h-4 w-4" />
            Back to Addresses
          </Link>
        </Button>
        <h1 className="mt-2 text-3xl md:text-4xl">Add New Address</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Add a new shipping address to your account for faster checkout.
        </p>
      </div>

      <AddressForm mode="create" />
    </div>
  );
}
