import { describe, it, expect } from "vitest";
import {
  orderDtoSchema,
  orderDetailDtoSchema,
  recentOrderDtoSchema,
  serializeOrder,
  serializeOrders,
  serializeOrderDetail,
  serializeRecentOrders,
} from "@/app/account/orders/_lib/dto";

describe("Order DTO & Serialization", () => {
  const rawOrder = {
    id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    orderNumber: "ORD-2026-0001",
    userId: "b1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    subtotal: "250.00",
    shipping: "0.00",
    discount: "25.00",
    tax: "33.75",
    total: "258.75",
    shippingFullName: "John Doe",
    shippingPhone: "+966501234567",
    shippingStreet: "King Fahd Road",
    shippingCity: "Riyadh",
    shippingState: "Riyadh Province",
    shippingPostalCode: "12345",
    shippingCountry: "SA",
    shippingMethod: "standard",
    paymentMethod: "card" as const,
    paymentStatus: "paid" as const,
    stripePaymentIntentId: "pi_123456",
    paidAt: new Date("2026-01-01T12:00:00Z"),
    status: "confirmed" as const,
    couponCode: "SAVE10",
    couponDiscountType: "percentage" as const,
    couponDiscountValue: "10.00",
    customerNote: "Please deliver after 5 PM",
    adminNote: null,
    createdAt: new Date("2026-01-01T11:55:00Z"),
    updatedAt: new Date("2026-01-01T12:00:00Z"),
    items: [
      {
        id: "c1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
        orderId: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
        productVariantId: "d1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
        variantSku: "ANQ-DRS-001-S",
        title: "Classic Silk Abaya",
        sizeLabel: "S",
        imageUrl: "https://example.com/item.jpg",
        quantity: 1,
        unitPrice: "250.00",
        totalPrice: "250.00",
        createdAt: new Date("2026-01-01T11:55:00Z"),
        updatedAt: new Date("2026-01-01T11:55:00Z"),
      },
    ],
  };

  it("coerces numeric decimal strings to numbers in orderDtoSchema", () => {
    const result = orderDtoSchema.parse(rawOrder);

    expect(result.subtotal).toBe(250);
    expect(result.shipping).toBe(0);
    expect(result.discount).toBe(25);
    expect(result.tax).toBe(33.75);
    expect(result.total).toBe(258.75);
    expect(result.items[0].unitPrice).toBe(250);
    expect(result.items[0].totalPrice).toBe(250);
  });

  it("serializes single order via serializeOrder", () => {
    const result = serializeOrder(rawOrder);
    expect(result.orderNumber).toBe("ORD-2026-0001");
    expect(typeof result.total).toBe("number");
    expect(result.total).toBe(258.75);
  });

  it("serializes order list via serializeOrders", () => {
    const result = serializeOrders([rawOrder]);
    expect(result).toHaveLength(1);
    expect(result[0].orderNumber).toBe("ORD-2026-0001");
  });

  it("serializes full order detail with statusHistory", () => {
    const rawOrderDetail = {
      ...rawOrder,
      statusHistory: [
        {
          id: "e1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
          orderId: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
          status: "pending" as const,
          note: "Order received",
          occurredAt: new Date("2026-01-01T11:55:00Z"),
          createdAt: new Date("2026-01-01T11:55:00Z"),
          updatedAt: new Date("2026-01-01T11:55:00Z"),
        },
      ],
    };

    const parsed = orderDetailDtoSchema.parse(rawOrderDetail);
    expect(parsed.statusHistory).toHaveLength(1);

    const result = serializeOrderDetail(rawOrderDetail);
    expect(result.statusHistory).toHaveLength(1);
    expect(result.statusHistory[0].status).toBe("pending");
  });

  it("serializes recent orders via serializeRecentOrders", () => {
    const rawRecent = [
      {
        id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
        orderNumber: "ORD-2026-0001",
        status: "confirmed" as const,
        total: "258.75",
        createdAt: new Date("2026-01-01T11:55:00Z"),
        itemCount: 2,
      },
    ];

    const result = serializeRecentOrders(rawRecent);
    expect(result).toHaveLength(1);
    expect(result[0].total).toBe(258.75);
    expect(result[0].itemCount).toBe(2);
    expect(recentOrderDtoSchema.safeParse(result[0]).success).toBe(true);
  });
});
