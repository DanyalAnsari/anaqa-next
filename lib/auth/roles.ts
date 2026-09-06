export const roles = {
  admin: "admin",
  customer: "customer",
} as const;

export type Role = (typeof roles)[keyof typeof roles];

export function isAdmin(role: string | null | undefined) {
  return role === roles.admin;
}
