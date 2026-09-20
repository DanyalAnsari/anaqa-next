import { requireUserSession } from "@/lib/auth/server";
import { eq, asc } from "drizzle-orm";
import { AddressesClient } from "./_components/addresses-client";
import { db } from "@/database";
import { address } from "@/database/schemas";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Addresses | Anaqa",
  description: "Manage your saved shipping addresses.",
};

export default async function AddressesPage() {
  const session = await requireUserSession("/auth/sign-in");

  const addresses = await db
    .select()
    .from(address)
    .where(eq(address.userId, session.user.id))
    .orderBy(asc(address.createdAt));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Addresses</h1>
        <p className="text-muted-foreground mt-1">
          Manage your shipping addresses for faster checkout.
        </p>
      </div>

      <AddressesClient addresses={addresses} />
    </div>
  );
}
