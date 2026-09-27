"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/database";
import { address } from "@/database/schemas";
import { requireUserSession } from "@/lib/auth/server";
import { addressMutationSchema } from "./validations";
import { uuidSchema } from "@/lib/validations/common";
import { isAppError, ValidationError, NotFoundError } from "@/lib/errors";
import type { z } from "zod";
import type { ActionResult } from "@/types";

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
    const parsed = addressMutationSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid address input",
      );
    }
    const data = parsed.data;

    const session = await requireUserSession("/auth/sign-in");
    const userId = session.user.id;

    const created = await db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: address.id })
        .from(address)
        .where(eq(address.userId, userId))
        .limit(1);

      if (data.isDefault) {
        await tx
          .update(address)
          .set({ isDefault: false })
          .where(and(eq(address.userId, userId), eq(address.isDefault, true)));
      }

      const [res] = await tx
        .insert(address)
        .values({
          ...data,
          userId,
          isDefault: !existing || data.isDefault,
        })
        .returning({ id: address.id });

      return res;
    });

    revalidateAddresses();
    return { success: true, data: created };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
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
    const validId = parseAddressId(addressId);
    if (!validId) throw new ValidationError("Invalid address ID");

    const parsed = addressMutationSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid address input",
      );
    }
    const data = parsed.data;

    const session = await requireUserSession("/auth/sign-in");
    const userId = session.user.id;

    await db.transaction(async (tx) => {
      if (data.isDefault) {
        await tx
          .update(address)
          .set({ isDefault: false })
          .where(
            and(
              eq(address.userId, userId),
              eq(address.isDefault, true),
              ne(address.id, validId),
            ),
          );
      }

      const updated = await tx
        .update(address)
        .set(data)
        .where(and(eq(address.id, validId), eq(address.userId, userId)))
        .returning({ id: address.id });

      if (!updated.length) throw new NotFoundError("Address", validId);
    });

    revalidateAddresses();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update address",
    };
  }
}

export async function deleteAddress(addressId: string): Promise<ActionResult> {
  try {
    const validId = parseAddressId(addressId);
    if (!validId) throw new ValidationError("Invalid address ID");

    const session = await requireUserSession("/auth/sign-in");
    const userId = session.user.id;

    await db.transaction(async (tx) => {
      const [deleted] = await tx
        .delete(address)
        .where(and(eq(address.id, validId), eq(address.userId, userId)))
        .returning({ isDefault: address.isDefault });

      if (!deleted) throw new NotFoundError("Address", validId);

      if (deleted.isDefault) {
        const [replacement] = await tx
          .select({ id: address.id })
          .from(address)
          .where(eq(address.userId, userId))
          .limit(1);

        if (replacement) {
          await tx
            .update(address)
            .set({ isDefault: true })
            .where(eq(address.id, replacement.id));
        }
      }
    });

    revalidateAddresses();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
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
    const validId = parseAddressId(addressId);
    if (!validId) throw new ValidationError("Invalid address ID");

    const session = await requireUserSession("/auth/sign-in");
    const userId = session.user.id;

    await db.transaction(async (tx) => {
      const [owned] = await tx
        .select({ id: address.id })
        .from(address)
        .where(and(eq(address.id, validId), eq(address.userId, userId)))
        .limit(1);

      if (!owned) throw new NotFoundError("Address", validId);

      await tx
        .update(address)
        .set({ isDefault: false })
        .where(and(eq(address.userId, userId), eq(address.isDefault, true)));

      await tx
        .update(address)
        .set({ isDefault: true })
        .where(and(eq(address.id, validId), eq(address.userId, userId)));
    });

    revalidateAddresses();
    return { success: true };
  } catch (error) {
    if (isAppError(error)) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to set default address",
    };
  }
}
