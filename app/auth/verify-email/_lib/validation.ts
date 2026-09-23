import { z } from "zod";

export const emailSchema = z
  .string()
  .email("Invalid email address")
  .max(255, "Email must not exceed 255 characters");

export const resendVerificationSchema = z.object({
  email: emailSchema,
});

export const otpSchema = z
  .string()
  .length(6, "Code must be exactly 6 digits")
  .regex(/^\d+$/, "Code must contain only digits");

export const verifyOtpSchema = z.object({
  email: emailSchema,
  otp: otpSchema,
});

export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
export type OtpInput = z.infer<typeof otpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
