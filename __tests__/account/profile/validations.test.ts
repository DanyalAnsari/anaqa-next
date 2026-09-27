import { describe, it, expect } from "vitest";
import {
  passwordSchema,
  updateProfileSchema,
  changePasswordSchema,
  avatarFileSchema,
} from "@/app/account/profile/_lib/validations";

describe("Profile Validations", () => {
  describe("passwordSchema", () => {
    it("accepts valid passwords meeting all criteria", () => {
      const validPasswords = [
        "StrongP@ss1",
        "Abcdef1!",
        "Complex#Pass99",
        "P@ssword2026!",
      ];

      for (const pass of validPasswords) {
        const result = passwordSchema.safeParse(pass);
        expect(result.success).toBe(true);
      }
    });

    it("rejects passwords shorter than 8 characters", () => {
      const result = passwordSchema.safeParse("Sh0rt!");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Password must be at least 8 characters",
        );
      }
    });

    it("rejects passwords longer than 128 characters", () => {
      const longPass = "A1!" + "a".repeat(130);
      const result = passwordSchema.safeParse(longPass);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("Password is too long");
      }
    });

    it("rejects passwords without uppercase letters", () => {
      const result = passwordSchema.safeParse("password123!");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Password must contain at least one uppercase letter",
        );
      }
    });

    it("rejects passwords without lowercase letters", () => {
      const result = passwordSchema.safeParse("PASSWORD123!");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Password must contain at least one lowercase letter",
        );
      }
    });

    it("rejects passwords without numbers", () => {
      const result = passwordSchema.safeParse("Password!@#");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Password must contain at least one number",
        );
      }
    });

    it("rejects passwords without special characters", () => {
      const result = passwordSchema.safeParse("Password123");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Password must contain at least one special character",
        );
      }
    });
  });

  describe("updateProfileSchema", () => {
    it("accepts valid name and phone", () => {
      const result = updateProfileSchema.safeParse({
        firstName: "Danyal",
        lastName: "Ansari",
        phone: "+15551234567",
      });

      expect(result.success).toBe(true);
    });

    it("accepts empty or omitted phone", () => {
      const resultWithEmpty = updateProfileSchema.safeParse({
        firstName: "Danyal",
        lastName: "Ansari",
        phone: "",
      });
      expect(resultWithEmpty.success).toBe(true);

      const resultWithUndefined = updateProfileSchema.safeParse({
        firstName: "Danyal",
        lastName: "Ansari",
      });
      expect(resultWithUndefined.success).toBe(true);
    });

    it("trims whitespace from names", () => {
      const result = updateProfileSchema.safeParse({
        firstName: "  Danyal  ",
        lastName: "  Ansari  ",
        phone: "",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.firstName).toBe("Danyal");
        expect(result.data.lastName).toBe("Ansari");
      }
    });

    it("rejects names shorter than 2 characters", () => {
      const result = updateProfileSchema.safeParse({
        firstName: "D",
        lastName: "Ansari",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "First name must be at least 2 characters",
        );
      }

      const result2 = updateProfileSchema.safeParse({
        firstName: "Danyal",
        lastName: "A",
      });
      expect(result2.success).toBe(false);
      if (!result2.success) {
        expect(result2.error.issues[0].message).toBe(
          "Last name must be at least 2 characters",
        );
      }
    });

    it("rejects names exceeding 100 characters", () => {
      const longName = "A".repeat(101);
      const result = updateProfileSchema.safeParse({
        firstName: longName,
        lastName: "Ansari",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "First name must not exceed 100 characters",
        );
      }
    });

    it("rejects invalid phone numbers", () => {
      const result = updateProfileSchema.safeParse({
        firstName: "Danyal",
        lastName: "Ansari",
        phone: "not-a-phone-number",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("changePasswordSchema", () => {
    it("accepts valid change password payload", () => {
      const result = changePasswordSchema.safeParse({
        currentPassword: "OldPassword1!",
        newPassword: "NewPassword1!",
        confirmNewPassword: "NewPassword1!",
      });

      expect(result.success).toBe(true);
    });

    it("rejects empty current password", () => {
      const result = changePasswordSchema.safeParse({
        currentPassword: "",
        newPassword: "NewPassword1!",
        confirmNewPassword: "NewPassword1!",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Current password is required",
        );
      }
    });

    it("rejects when new password equals current password", () => {
      const result = changePasswordSchema.safeParse({
        currentPassword: "SamePassword1!",
        newPassword: "SamePassword1!",
        confirmNewPassword: "SamePassword1!",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.some((i) =>
          i.message.includes("New password must be different"),
        )).toBe(true);
      }
    });

    it("rejects when confirmNewPassword does not match newPassword", () => {
      const result = changePasswordSchema.safeParse({
        currentPassword: "OldPassword1!",
        newPassword: "NewPassword1!",
        confirmNewPassword: "DifferentPassword1!",
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.some((i) =>
          i.message.includes("Passwords do not match"),
        )).toBe(true);
      }
    });
  });

  describe("avatarFileSchema", () => {
    it("accepts valid image file types (jpeg, png, webp, gif) within 5MB", () => {
      const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      for (const type of validTypes) {
        const file = new File(["dummy content"], "avatar.jpg", { type });
        const result = avatarFileSchema.safeParse(file);
        expect(result.success).toBe(true);
      }
    });

    it("rejects files exceeding max size (5MB)", () => {
      const largeContent = new Uint8Array(6 * 1024 * 1024);
      const file = new File([largeContent], "large.png", { type: "image/png" });
      const result = avatarFileSchema.safeParse(file);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "File size must be less than 5MB.",
        );
      }
    });

    it("rejects unsupported MIME types", () => {
      const invalidFiles = [
        new File(["text"], "doc.txt", { type: "text/plain" }),
        new File(["pdf"], "doc.pdf", { type: "application/pdf" }),
        new File(["<svg></svg>"], "icon.svg", { type: "image/svg+xml" }),
      ];

      for (const file of invalidFiles) {
        const result = avatarFileSchema.safeParse(file);
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toContain(
            "Invalid file type. Please upload a JPEG, PNG, WebP, or GIF image.",
          );
        }
      }
    });

    it("rejects non-file objects", () => {
      const result = avatarFileSchema.safeParse("not a file");
      expect(result.success).toBe(false);
    });
  });
});
