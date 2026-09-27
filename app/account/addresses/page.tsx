import { requireUserSession } from "@/lib/auth/server";
import Link from "next/link";
import { Plus, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddressCard } from "./_components/address-card";
import { getUserAddresses } from "./_lib/queries";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Addresses | Anaqa",
  description: "Manage your saved shipping addresses.",
};

export default async function AddressesPage() {
  const session = await requireUserSession("/auth/sign-in");
  const addresses = await getUserAddresses(session.user.id);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Addresses</h1>
          <p className="text-muted-foreground mt-1">
            Manage your shipping addresses for faster checkout.
          </p>
        </div>
        <Button
          asChild
          size="sm"
          className="gap-2 shrink-0 self-start sm:self-auto"
        >
          <Link href="/account/addresses/new">
            <Plus className="h-4 w-4" />
            Add Address
          </Link>
        </Button>
      </div>

      {/* Address Grid or Empty State */}
      {addresses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed rounded-xl bg-secondary/20">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
            <MapPin className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold mb-2">No Addresses Yet</h2>
          <p className="text-muted-foreground mb-6 max-w-sm">
            Add a shipping address to make checkout faster and easier.
          </p>
          <Button asChild className="gap-2">
            <Link href="/account/addresses/new">
              <Plus className="h-4 w-4" />
              Add Your First Address
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <AddressCard key={addr.id} address={addr} />
          ))}
        </div>
      )}
    </div>
  );
}
