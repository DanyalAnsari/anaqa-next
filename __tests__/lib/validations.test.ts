import { describe, it, expect } from "vitest";
import {
  emailSchema,
  passwordSchema,
  registerSchema,
} from "@/app/auth/sign-up/_lib/validation";
import {
  otpSchema,
  verifyOtpSchema,
} from "@/app/auth/verify-email/_lib/validation";
import { loginSchema } from "@/app/auth/sign-in/_lib/validation";
import { forgotPasswordSchema } from "@/app/auth/forgot-password/_lib/validation";
import { resetPasswordSchema } from "@/app/auth/reset-password/_lib/validation";
import { uuidSchema, phoneSchema } from "@/lib/validations/common";

describe("auth validations", () => {
  describe("emailSchema", () => {
    it("accepts valid email addresses", () => {
      expect(emailSchema.safeParse("user@example.com").success).toBe(true);
      expect(emailSchema.safeParse("customer.test+1@anaqa.com").success).toBe(
        true,
      );
    });

    it("rejects invalid email formats", () => {
      expect(emailSchema.safeParse("not-an-email").success).toBe(false);
      expect(emailSchema.safeParse("").success).toBe(false);
    });
  });

  describe("passwordSchema", () => {
    it("validates complex passwords", () => {
      expect(passwordSchema.safeParse("StrongP@ss123").success).toBe(true);
    });

    it("rejects weak passwords missing required character types", () => {
      expect(passwordSchema.safeParse("short").success).toBe(false); // too short
      expect(passwordSchema.safeParse("alllowercase123!").success).toBe(false); // missing uppercase
      expect(passwordSchema.safeParse("ALLUPPERCASE123!").success).toBe(false); // missing lowercase
      expect(passwordSchema.safeParse("NoNumberPassword!").success).toBe(false); // missing number
      expect(passwordSchema.safeParse("NoSpecialChar123").success).toBe(false); // missing special char
    });
  });

  describe("phoneSchema", () => {
    it("validates phone number formats", () => {
      expect(phoneSchema.safeParse("+966 50 123 4567").success).toBe(true);
      expect(phoneSchema.safeParse("0501234567").success).toBe(true);
      expect(phoneSchema.safeParse("").success).toBe(false);
      expect(phoneSchema.safeParse("abc-phone").success).toBe(false);
    });
  });

  describe("registerSchema", () => {
    it("accepts matching password and confirmPassword", () => {
      const result = registerSchema.safeParse({
        name: "Fatima Al-Sayed",
        email: "fatima@example.com",
        password: "SecurePass!123",
        confirmPassword: "SecurePass!123",
      });
      expect(result.success).toBe(true);
    });

    it("rejects mismatched passwords", () => {
      const result = registerSchema.safeParse({
        name: "Fatima Al-Sayed",
        email: "fatima@example.com",
        password: "SecurePass!123",
        confirmPassword: "DifferentPass!123",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.path).toContain("confirmPassword");
      }
    });
  });

  describe("loginSchema", () => {
    it("validates login inputs", () => {
      expect(
        loginSchema.safeParse({
          email: "test@example.com",
          password: "password123",
        }).success,
      ).toBe(true);
      expect(
        loginSchema.safeParse({
          email: "not-an-email",
          password: "password123",
        }).success,
      ).toBe(false);
    });
  });

  describe("forgotPasswordSchema & resetPasswordSchema", () => {
    it("validates forgot password input", () => {
      expect(
        forgotPasswordSchema.safeParse({ email: "user@example.com" }).success,
      ).toBe(true);
      expect(
        forgotPasswordSchema.safeParse({ email: "invalid" }).success,
      ).toBe(false);
    });

    it("validates reset password input", () => {
      expect(
        resetPasswordSchema.safeParse({
          password: "SecurePass!123",
          confirmPassword: "SecurePass!123",
        }).success,
      ).toBe(true);
    });
  });

  describe("otpSchema & verifyOtpSchema", () => {
    it("requires exactly 6 digits", () => {
      expect(otpSchema.safeParse("123456").success).toBe(true);
      expect(otpSchema.safeParse("12345").success).toBe(false);
      expect(otpSchema.safeParse("1234567").success).toBe(false);
      expect(otpSchema.safeParse("12a456").success).toBe(false);
    });

    it("validates verifyOtpSchema", () => {
      expect(
        verifyOtpSchema.safeParse({
          email: "user@example.com",
          otp: "123456",
        }).success,
      ).toBe(true);
    });
  });

  describe("uuidSchema", () => {
    it("validates standard UUID v4 strings", () => {
      expect(
        uuidSchema.safeParse("123e4567-e89b-12d3-a456-426614174000").success,
      ).toBe(true);
      expect(uuidSchema.safeParse("invalid-uuid-string").success).toBe(false);
    });
  });
});
