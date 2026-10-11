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

import { ShinyText } from "@/components/ui/shiny-text";
import { Magnet } from "@/components/ui/magnet";

export default async function AddressesPage() {
  const session = await requireUserSession("/auth/sign-in");
  const addresses = await getUserAddresses(session.user.id);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1
            className="text-2xl md:text-3xl font-normal tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            My <ShinyText text="Addresses" shineColor="rgba(212, 175, 55, 0.95)" />
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your shipping addresses for faster checkout.
          </p>
        </div>
        <Magnet padding={40} magnetStrength={3} className="shrink-0 self-start sm:self-auto">
          <Button
            asChild
            size="sm"
            className="gap-2"
          >
            <Link href="/account/addresses/new">
              <Plus className="h-4 w-4" />
              Add Address
            </Link>
          </Button>
        </Magnet>
      </div>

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
