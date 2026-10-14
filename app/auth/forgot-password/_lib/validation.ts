import { z } from "zod";

export const emailSchema = z
  .email("Invalid email address")
  .max(255, "Email must not exceed 255 characters");

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
