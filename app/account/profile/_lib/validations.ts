import { z } from "zod";
import { phoneSchema } from "@/lib/validations/common";
import { AVATAR_MAX_SIZE, AVATAR_MIME_TYPES } from "@/constants";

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

export const updateProfileSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "First name must be at least 2 characters")
    .max(100, "First name must not exceed 100 characters"),
  lastName: z
    .string()
    .trim()
    .min(2, "Last name must be at least 2 characters")
    .max(100, "Last name must not exceed 100 characters"),
  phone: phoneSchema.optional().or(z.literal("")),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema,
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Passwords do not match",
    path: ["confirmNewPassword"],
  });

export const avatarFileSchema = z
  .file({ message: "No valid image file provided" })
  .max(AVATAR_MAX_SIZE, { message: "File size must be less than 5MB." })
  .mime(AVATAR_MIME_TYPES, {
    message: "Invalid file type. Please upload a JPEG, PNG, WebP, or GIF image.",
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
