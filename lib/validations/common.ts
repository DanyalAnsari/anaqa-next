import { z } from "zod";

export const uuidSchema = z.uuid("Invalid identifier");

export const phoneSchema = z
  .string()
  .min(1, "Phone number is required")
  .regex(/^[\d\s\-+()]+$/, "Invalid phone number format");
