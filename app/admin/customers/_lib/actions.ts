"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { db } from "@/database";
import { user } from "@/database/schemas";
import { requireAdmin } from "@/lib/auth/server";
import {
  handleActionError,
  ValidationError,
  NotFoundError,
} from "@/lib/errors";
import {
  updateCustomerRoleSchema,
  type UpdateCustomerRoleInput,
} from "./validations";
import type { ActionResult } from "@/types";

function revalidateCustomers(userId?: string) {
  revalidatePath("/admin/customers");
  if (userId) {
    revalidatePath(`/admin/customers/${userId}`);
  }
}

export async function updateCustomerRole(
  input: UpdateCustomerRoleInput,
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const parsed = updateCustomerRoleSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues[0]?.message ?? "Invalid role update data",
      );
    }
    const { userId, role } = parsed.data;

    const [updated] = await db
      .update(user)
      .set({ role, updatedAt: new Date() })
      .where(eq(user.id, userId))
      .returning({ id: user.id });

    if (!updated) {
      throw new NotFoundError("User", userId);
    }

    revalidateCustomers(userId);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return handleActionError(error, "Unable to update customer role");
  }
}
