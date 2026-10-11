import { createSelectSchema } from "drizzle-zod";
import { user } from "@/database/schemas";
import { z } from "zod";

/**
 * Base Zod schema auto-generated from Drizzle ORM `user` table definition.
 * Stays automatically synchronized with any DB column changes.
 */
export const selectUserSchema = createSelectSchema(user, {
  id: z.string(), // Allow string IDs (UUIDs or custom string IDs)
  name: z.string().nullish().transform((val) => val ?? ""),
});

/**
 * Client-facing User DTO schema picking safe UI fields
 * and automatically stripping sensitive or internal database fields.
 */
export const UserDTOSchema = selectUserSchema
  .pick({
    id: true,
    name: true,
    email: true,
    image: true,
    emailVerified: true,
    role: true,
    phone: true,
    createdAt: true,
    orderUpdates: true,
  })
  .partial({
    image: true,
    role: true,
    phone: true,
    createdAt: true,
    orderUpdates: true,
  });

export type UserDTO = z.infer<typeof UserDTOSchema>;

/**
 * Sanitizes and validates a raw user object into a type-safe UserDTO.
 */
export function toUserDTO(userData: unknown): UserDTO {
  return UserDTOSchema.parse(userData);
}
