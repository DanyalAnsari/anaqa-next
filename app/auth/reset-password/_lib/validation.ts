import { z } from "zod";

const PASSWORD_REGEX = {
  uppercase: /[A-Z]/,
  lowercase: /[a-z]/,
  number: /[0-9]/,
  special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/,
};

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long")
  .refine(
    (val) => PASSWORD_REGEX.uppercase.test(val),
    "Password must contain at least one uppercase letter",
  )
  .refine(
    (val) => PASSWORD_REGEX.lowercase.test(val),
    "Password must contain at least one lowercase letter",
  )
  .refine(
    (val) => PASSWORD_REGEX.number.test(val),
    "Password must contain at least one number",
  )
  .refine(
    (val) => PASSWORD_REGEX.special.test(val),
    "Password must contain at least one special character",
  );

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
