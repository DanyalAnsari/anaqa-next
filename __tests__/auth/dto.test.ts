import { describe, it, expect } from "vitest";
import { toUserDTO } from "@/lib/auth/dto";

describe("User DTO Sanitization", () => {
  it("trims raw database user object to safe UserDTO fields", () => {
    const rawUser = {
      id: "usr-123",
      name: "Jane Doe",
      email: "jane@example.com",
      emailVerified: true,
      role: "customer",
      phone: "+123456789",
      createdAt: new Date("2026-01-01"),
      hashedPassword: "secret_hash_value",
      internalDbId: 9982,
      twoFactorSecret: "secret_2fa",
    };

    const dto = toUserDTO(rawUser);

    expect(dto).toEqual({
      id: "usr-123",
      name: "Jane Doe",
      email: "jane@example.com",
      image: null,
      emailVerified: true,
      role: "customer",
      phone: "+123456789",
      createdAt: new Date("2026-01-01"),
    });

    expect((dto as any).hashedPassword).toBeUndefined();
    expect((dto as any).twoFactorSecret).toBeUndefined();
    expect((dto as any).internalDbId).toBeUndefined();
  });
});
