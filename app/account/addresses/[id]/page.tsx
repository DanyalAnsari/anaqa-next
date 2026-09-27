import { requireUserSession } from "@/lib/auth/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddressForm } from "../_components/address-form";
import { getAddressById } from "../_lib/queries";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit Address | Anaqa",
  description: "Update your shipping address details.",
};

interface EditAddressPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditAddressPage({
  params,
}: EditAddressPageProps) {
  const session = await requireUserSession("/auth/sign-in");
  const { id } = await params;

  const existingAddress = await getAddressById(id, session.user.id);
  if (!existingAddress) notFound();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="mb-2 -ml-2 text-muted-foreground gap-1.5"
        >
          <Link href="/account/addresses">
            <ArrowLeft className="h-4 w-4" />
            Back to Addresses
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Edit Address</h1>
        <p className="text-muted-foreground mt-1">
          Update the delivery details for your{" "}
          <span className="font-medium text-foreground capitalize">
            &ldquo;{existingAddress.label}&rdquo;
          </span>{" "}
          address.
        </p>
      </div>

      <AddressForm
        mode="edit"
        addressId={existingAddress.id}
        initialData={existingAddress}
      />
    </div>
  );
}
