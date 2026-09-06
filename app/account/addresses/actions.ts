"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/database";
import { address } from "@/database/schemas";
import { getServerSession } from "@/lib/actions";
import { addressMutationSchema } from "@/lib/validations/account";
import { uuidSchema } from "@/lib/validations/common";
import type { z } from "zod";

type ActionResult<T = void> =
  { success: true; data?: T } | { success: false; error: string };

async function getAuthenticatedUserId() {
  const session = await getServerSession();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

function parseAddressId(addressId: string) {
  const parsed = uuidSchema.safeParse(addressId);
  return parsed.success ? parsed.data : null;
}

function revalidateAddresses() {
  revalidatePath("/account/addresses");
  revalidatePath("/account");
}

export async function createAddress(
  input: z.input<typeof addressMutationSchema>,
): Promise<ActionResult<{ id: string }>> {
  try {
    const userId = await getAuthenticatedUserId();
    const parsed = addressMutationSchema.safeParse(input);
    if (!parsed.success)
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid input",
      };
    const data = parsed.data;
    const existing = await db
      .select({ id: address.id })
      .from(address)
      .where(eq(address.userId, userId))
      .limit(1);
    if (data.isDefault)
      await db
        .update(address)
        .set({ isDefault: false })
        .where(and(eq(address.userId, userId), eq(address.isDefault, true)));
    const [created] = await db
      .insert(address)
      .values({
        ...data,
        userId,
        isDefault: existing.length === 0 || data.isDefault,
      })
      .returning({ id: address.id });
    revalidateAddresses();
    return { success: true, data: created };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to create address",
    };
  }
}

export async function updateAddress(
  addressId: string,
  input: z.input<typeof addressMutationSchema>,
): Promise<ActionResult> {
  try {
    const userId = await getAuthenticatedUserId();
    const validId = parseAddressId(addressId);
    const parsed = addressMutationSchema.safeParse(input);
    if (!validId) return { success: false, error: "Invalid address ID" };
    if (!parsed.success)
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid input",
      };
    const data = parsed.data;
    if (data.isDefault)
      await db
        .update(address)
        .set({ isDefault: false })
        .where(
          and(
            eq(address.userId, userId),
            eq(address.isDefault, true),
            ne(address.id, validId),
          ),
        );
    const updated = await db
      .update(address)
      .set(data)
      .where(and(eq(address.id, validId), eq(address.userId, userId)))
      .returning({ id: address.id });
    if (!updated.length) return { success: false, error: "Address not found" };
    revalidateAddresses();
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update address",
    };
  }
}

export async function deleteAddress(addressId: string): Promise<ActionResult> {
  try {
    const userId = await getAuthenticatedUserId();
    const validId = parseAddressId(addressId);
    if (!validId) return { success: false, error: "Invalid address ID" };
    const [deleted] = await db
      .delete(address)
      .where(and(eq(address.id, validId), eq(address.userId, userId)))
      .returning({ isDefault: address.isDefault });
    if (!deleted) return { success: false, error: "Address not found" };
    if (deleted.isDefault) {
      const [replacement] = await db
        .select({ id: address.id })
        .from(address)
        .where(eq(address.userId, userId))
        .limit(1);
      if (replacement)
        await db
          .update(address)
          .set({ isDefault: true })
          .where(eq(address.id, replacement.id));
    }
    revalidateAddresses();
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to delete address",
    };
  }
}

export async function setDefaultAddress(
  addressId: string,
): Promise<ActionResult> {
  try {
    const userId = await getAuthenticatedUserId();
    const validId = parseAddressId(addressId);
    if (!validId) return { success: false, error: "Invalid address ID" };
    const [owned] = await db
      .select({ id: address.id })
      .from(address)
      .where(and(eq(address.id, validId), eq(address.userId, userId)))
      .limit(1);
    if (!owned) return { success: false, error: "Address not found" };
    await db
      .update(address)
      .set({ isDefault: false })
      .where(and(eq(address.userId, userId), eq(address.isDefault, true)));
    await db
      .update(address)
      .set({ isDefault: true })
      .where(and(eq(address.id, validId), eq(address.userId, userId)));
    revalidateAddresses();
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to set default address",
    };
  }
}
