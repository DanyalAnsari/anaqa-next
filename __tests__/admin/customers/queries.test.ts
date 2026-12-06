import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockRequireAdmin, mockListUsers, selectCalls, mockSelect } =
  vi.hoisted(() => {
    const mockRequireAdmin = vi.fn();
    const mockListUsers = vi.fn();
    const selectCalls: Array<{ whereArg: unknown }> = [];

    const mockUsers = [
      {
        id: "11111111-1111-4111-8111-111111111111",
        name: "Alice Admin",
        email: "alice@example.com",
        image: null,
        phone: null,
        role: "admin",
        banned: null,
        banReason: null,
        banExpires: null,
        emailVerified: true,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    ];

    const mockSelect = vi.fn((fields: Record<string, unknown>) => {
      if ("total" in fields) {
        return {
          from: vi.fn(() => ({
            where: vi.fn((whereArg: unknown) => {
              selectCalls.push({ whereArg });
              return Promise.resolve([{ total: 1 }]);
            }),
          })),
        };
      }
      if ("ordersCount" in fields) {
        return {
          from: vi.fn(() => ({
            where: vi.fn(() => ({
              groupBy: vi
                .fn()
                .mockResolvedValue([
                  {
                    userId: "11111111-1111-4111-8111-111111111111",
                    ordersCount: 3,
                    totalSpent: 450,
                  },
                ]),
            })),
          })),
        };
      }
      return {
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            orderBy: vi.fn(() => ({
              limit: vi.fn(() => ({
                offset: vi.fn().mockResolvedValue(mockUsers),
              })),
            })),
          })),
        })),
      };
    });

    return { mockRequireAdmin, mockListUsers, selectCalls, mockSelect };
  });

vi.mock("@/lib/auth/server", () => ({
  requireAdmin: mockRequireAdmin,
}));

vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      listUsers: mockListUsers,
      getUser: vi.fn(),
    },
  },
}));

vi.mock("@/database", () => ({
  db: {
    select: mockSelect,
  },
}));

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

import { getCustomers } from "@/app/admin/customers/_lib/queries";

function collectSqlTokens(node: unknown, out: string[] = []): string[] {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const item of node) collectSqlTokens(item, out);
    return out;
  }
  const rec = node as Record<string, unknown>;
  if (typeof rec.name === "string") out.push(rec.name);
  if (Array.isArray(rec.value)) {
    for (const v of rec.value) {
      if (typeof v === "string") out.push(v);
    }
  }
  if ("queryChunks" in rec) collectSqlTokens(rec.queryChunks, out);
  if ("column" in rec) collectSqlTokens(rec.column, out);
  return out;
}

describe("Issue 25: getCustomers combines search, role, and status via Drizzle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    selectCalls.length = 0;
    mockRequireAdmin.mockResolvedValue({
      user: { id: "admin-1", role: "admin" },
      session: { id: "sess-1" },
    });
  });

  it("queries the user table with Drizzle combining role, active status (including null banned), and search", async () => {
    const result = await getCustomers({
      role: "admin",
      status: "active",
      search: "alice",
      page: 1,
      pageSize: 10,
    });

    expect(mockRequireAdmin).toHaveBeenCalled();
    expect(mockListUsers).not.toHaveBeenCalled();
    expect(selectCalls).toHaveLength(1);

    const tokens = collectSqlTokens(selectCalls[0]?.whereArg).join(" ");
    expect(tokens).toContain("role");
    expect(tokens).toContain("banned");
    expect(tokens).toContain("is null");
    expect(tokens).toContain("email");

    expect(result).toEqual({
      customers: [
        expect.objectContaining({
          id: "11111111-1111-4111-8111-111111111111",
          email: "alice@example.com",
          role: "admin",
          banned: false,
          ordersCount: 3,
          totalSpent: 450,
        }),
      ],
      total: 1,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });
  });

  it("rejects non-admin access when requireAdmin fails", async () => {
    mockRequireAdmin.mockRejectedValue(new Error("Forbidden"));

    await expect(getCustomers()).rejects.toThrow("Forbidden");
    expect(mockSelect).not.toHaveBeenCalled();
  });
});
