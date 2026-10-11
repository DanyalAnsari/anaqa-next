import { z } from "zod";
import { roles } from "@/lib/auth/roles";
import { uuidSchema } from "@/lib/validations/common";

export const updateCustomerRoleSchema = z.object({
  userId: uuidSchema,
  role: z.enum([roles.admin, roles.customer]),
});

export type UpdateCustomerRoleInput = z.infer<typeof updateCustomerRoleSchema>;
