import "server-only";

import { db } from "@/database";
import type { Address } from "@/database/schemas";
import { uuidSchema } from "@/lib/validations/common";

export async function getUserAddresses(userId: string): Promise<Address[]> {
  return db.query.address.findMany({
    where: (address, { eq }) => eq(address.userId, userId),
    orderBy: (address, { desc, asc }) => [
      desc(address.isDefault),
      asc(address.createdAt),
    ],
  });
}

export async function getAddressById(
  addressId: string,
  userId: string,
): Promise<Address | null> {
  const parsed = uuidSchema.safeParse(addressId);
  if (!parsed.success) return null;

  const found = await db.query.address.findFirst({
    where: (address, { and, eq }) =>
      and(eq(address.id, parsed.data), eq(address.userId, userId)),
  });

  return found ?? null;
}
