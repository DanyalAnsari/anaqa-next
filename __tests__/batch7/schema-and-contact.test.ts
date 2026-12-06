import { beforeEach, describe, expect, it, vi } from "vitest";
import * as schemas from "@/database/schemas";
import { db } from "@/database";
import { submitContactForm } from "@/app/(store)/contact/_lib/actions";

const { mockValues, mockInsert } = vi.hoisted(() => {
  const mockValues = vi.fn().mockResolvedValue(undefined);
  const mockInsert = vi.fn().mockReturnValue({ values: mockValues });
  return { mockValues, mockInsert };
});

vi.mock("@/database", () => ({
  db: {
    insert: mockInsert,
  },
}));

describe("Issues 21 & 22: Schema alignment and contact message persistence", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Issue 21: removes dropped productImage table from schema exports", () => {
    expect("productImage" in schemas).toBe(false);
  });

  it("Issue 22: exports contactMessage and persists contact submissions to DB", async () => {
    const contactTable = (schemas as Record<string, unknown>).contactMessage;
    expect(contactTable).toBeDefined();

    const input = {
      name: "Noura Al-Harbi",
      email: "noura@example.com",
      subject: "Bespoke Tailoring",
      message: "Do you offer custom sleeve length alterations?",
    };

    const result = await submitContactForm(input);
    expect(result).toEqual({ success: true });
    expect(db.insert).toHaveBeenCalledWith(contactTable);
    expect(mockValues).toHaveBeenCalledWith(input);
  });

  it("Issue 22: returns generic error when DB insert fails", async () => {
    mockValues.mockRejectedValueOnce(new Error("DB connection failed"));

    const result = await submitContactForm({
      name: "Noura Al-Harbi",
      email: "noura@example.com",
      subject: "Bespoke Tailoring",
      message: "Do you offer custom sleeve length alterations?",
    });

    expect(result).toEqual({
      success: false,
      error: "Failed to send message. Please try again later.",
    });
  });
});
