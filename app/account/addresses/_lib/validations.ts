import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import { address } from "@/database/schemas";

export const selectAddressSchema = createSelectSchema(address);
export type AddressDTO = z.infer<typeof selectAddressSchema>;

export const addressMutationSchema = createInsertSchema(address, {
  label: z.string().trim().min(1).max(50),
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(1).max(30),
  street: z.string().trim().min(1).max(200),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(1).max(20),
  country: z.string().trim().min(1).max(100),
  isDefault: z.boolean().optional(),
}).pick({
  label: true,
  fullName: true,
  phone: true,
  street: true,
  city: true,
  state: true,
  postalCode: true,
  country: true,
  isDefault: true,
});

export const addressSchema = addressMutationSchema;
