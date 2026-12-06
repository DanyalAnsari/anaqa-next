import { describe, expect, it, vi } from "vitest";
import { VALID_TRANSITIONS } from "@/app/admin/orders/_lib/dto";
import { updateOrderStatusSchema } from "@/app/admin/orders/_lib/validations";
import { cancelOrder } from "@/lib/orders/cancel";
import { orderItem } from "@/database/schemas";

describe("Issue 7: post-shipping cancellation and damaged item stock handling", () => {
  const validUuid = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";

  it("allows processing, shipped, and delivered orders to transition to cancelled", () => {
    expect(VALID_TRANSITIONS.processing).toContain("cancelled");
    expect(VALID_TRANSITIONS.shipped).toContain("cancelled");
    expect(VALID_TRANSITIONS.delivered).toContain("cancelled");
  });

  it("accepts optional damaged boolean on updateOrderStatusSchema", () => {
    const parsed = updateOrderStatusSchema.safeParse({
      orderId: validUuid,
      status: "cancelled",
      note: "Arrived torn",
      damaged: true,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toMatchObject({ damaged: true });
    }
  });

  it("skips stock restoration when cancelOrder is called with restoreInventory: false", async () => {
    const selectFromCalls: unknown[] = [];
    const setPayloads: Array<Record<string, unknown>> = [];
    const historyValues: Array<Record<string, unknown>> = [];

    const mockTx = {
      update: vi.fn().mockImplementation(() => ({
        set: vi.fn().mockImplementation((payload: Record<string, unknown>) => {
          setPayloads.push(payload);
          return {
            where: vi.fn().mockReturnThis(),
            returning: vi.fn().mockResolvedValue([
              {
                id: validUuid,
                couponCode: null,
                userId: "user-1",
              },
            ]),
          };
        }),
      })),
      select: vi.fn().mockImplementation(() => ({
        from: vi.fn().mockImplementation((table: unknown) => {
          selectFromCalls.push(table);
          return {
            where: vi.fn().mockResolvedValue([]),
          };
        }),
      })),
      insert: vi.fn().mockImplementation(() => ({
        values: vi.fn().mockImplementation((vals: Record<string, unknown>) => {
          historyValues.push(vals);
          return Promise.resolve();
        }),
      })),
    };

    const result = await cancelOrder(
      mockTx as unknown as Parameters<typeof cancelOrder>[0],
      {
        orderId: validUuid,
        expectedStatus: "delivered",
        expectedPaymentStatus: "paid",
        paymentStatus: "refunded",
        note: "Damaged on delivery",
        restoreInventory: false,
      } as Parameters<typeof cancelOrder>[1] & { restoreInventory: boolean },
    );

    expect(result).toBe(true);
    expect(setPayloads[0]).toMatchObject({
      status: "cancelled",
      paymentStatus: "refunded",
    });
    expect(selectFromCalls).not.toContain(orderItem);
    expect(historyValues[0]).toMatchObject({
      orderId: validUuid,
      status: "cancelled",
      note: "Damaged on delivery",
    });
  });

  it("still restores stock when restoreInventory is omitted", async () => {
    const selectFromCalls: unknown[] = [];
    const updateCount = { count: 0 };

    const mockTx = {
      update: vi.fn().mockImplementation(() => {
        updateCount.count += 1;
        return {
          set: vi.fn().mockReturnThis(),
          where: vi.fn().mockReturnThis(),
          returning: vi.fn().mockResolvedValue([
            {
              id: validUuid,
              couponCode: null,
              userId: "user-1",
            },
          ]),
        };
      }),
      select: vi.fn().mockImplementation(() => ({
        from: vi.fn().mockImplementation((table: unknown) => {
          selectFromCalls.push(table);
          return {
            where: vi.fn().mockReturnValue({
              orderBy: vi.fn().mockResolvedValue([
                {
                  productVariantId: "var-1",
                  productId: "prod-1",
                  quantity: 2,
                },
              ]),
            }),
          };
        }),
      })),
      insert: vi.fn().mockImplementation(() => ({
        values: vi.fn().mockResolvedValue(undefined),
      })),
    };

    const result = await cancelOrder(
      mockTx as unknown as Parameters<typeof cancelOrder>[0],
      {
        orderId: validUuid,
        expectedStatus: "delivered",
        expectedPaymentStatus: "paid",
        paymentStatus: "refunded",
        note: "Returned unopened",
      },
    );

    expect(result).toBe(true);
    expect(selectFromCalls).toContain(orderItem);
    expect(updateCount.count).toBeGreaterThan(1);
  });
});
