import { requireUserSession } from "@/lib/auth/server";
import Link from "next/link";
import { Plus, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyMedia,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { AddressCard } from "./_components/address-card";
import { getUserAddresses } from "./_lib/queries";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Addresses | Anaqa",
  description: "Manage your saved shipping addresses.",
};

import { PageHeader } from "@/components/shared/page-header";

export default async function AddressesPage() {
  const session = await requireUserSession("/auth/sign-in");
  const addresses = await getUserAddresses(session.user.id);

  return (
    <div className="space-y-8">
      {/* Header */}
      <PageHeader
        title="My Addresses"
        description="Manage your shipping addresses for faster checkout."
        actions={
          <Button asChild variant="outline">
            <Link href="/account/addresses/new">
              <Plus />
              Add Address
            </Link>
          </Button>
        }
      />

      {/* Address Grid or Empty State */}
      {addresses.length === 0 ? (
        <Empty>
          <EmptyMedia variant="icon">
            <MapPin className="h-6 w-6" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle>No Addresses Yet</EmptyTitle>
            <EmptyDescription>
              Add a shipping address to make checkout faster and easier.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild className="gap-2">
              <Link href="/account/addresses/new">
                <Plus className="h-4 w-4" />
                Add Your First Address
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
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
