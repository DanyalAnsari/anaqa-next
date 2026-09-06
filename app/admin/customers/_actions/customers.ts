"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/database";
import { user } from "@/database/schemas";
import { requireAdmin } from "@/lib/auth/server";
import { roles } from "@/lib/auth/roles";
import { uuidSchema } from "@/lib/validations/common";

const updateRoleSchema = z.object({
  userId: uuidSchema,
  role: z.enum([roles.admin, roles.customer]),
});

export async function updateCustomerRole(input: {
  userId: string;
  role: string;
}) {
  try {
    await requireAdmin();
    const { userId, role } = updateRoleSchema.parse(input);
    await db
      .update(user)
      .set({ role, updatedAt: new Date() })
      .where(eq(user.id, userId));
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Unable to update role",
    };
  }
}
