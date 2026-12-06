import { z } from "zod";

export const uuidSchema = z.uuid("Invalid identifier");

export const phoneSchema = z
  .string()
  .min(1, "Phone number is required")
  .regex(/^[\d\s\-+()]+$/, "Invalid phone number format");

export function parsePage(value: unknown, fallback = 1): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(num) || num < 1) return fallback;
  return num;
}

export function parsePageSize(
  value: unknown,
  fallback = 10,
  max = 100,
): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(num) || num < 1) return fallback;
  return Math.min(num, max);
}

export function parseEnumFilter<const T extends readonly string[]>(
  value: unknown,
  allowed: T,
  fallback: T[number],
): T[number] {
  return typeof value === "string" && allowed.includes(value)
    ? (value as T[number])
    : fallback;
}
