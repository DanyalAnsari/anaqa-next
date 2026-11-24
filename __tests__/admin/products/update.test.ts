import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFakeDb } from "@/__tests__/__mocks__/fake-db";
import { updateProduct } from "@/app/admin/products/[id]/edit/_lib/actions";
import type { ProductInput } from "@/app/admin/products/_lib/validations";
import { db } from "@/database";

vi.mock("@/lib/auth/server", () => ({ requireAdmin: vi.fn() }));
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));
vi.mock("@/database", () => ({ db: { transaction: vi.fn() } }));

const id = "c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33";

type Size = ProductInput["variants"][number]["size"];
const variant = (size: Size, stock: number, sku = `SKU-${size}`) => ({
  size,
  stock,
  sku,
  isPrimary: false,
  variantImages: [],
});
const existing = (size: Size, stock: number, sku?: string) => ({
  id: `id-${size}`,
  productId: id,
  ...variant(size, stock, sku),
});

function setup(variants: unknown[], rows: Record<string, unknown[]> = {}) {
  const fake = createFakeDb({
    "select product": [{ id }],
    "select product_variant": variants,
    "update product": [{ id, slug: "caftan" }],
    ...rows,
  });
  vi.mocked(db.transaction).mockImplementation((async (
    run: (tx: unknown) => unknown,
  ) => run(fake.client)) as never);
  return fake;
}

const save = (
  variants: ReturnType<typeof variant>[],
  loadedStock: ProductInput["loadedStock"],
) =>
  updateProduct(id, {
    name: "Caftan",
    price: 350,
    categoryId: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
    tags: [],
    gender: "women",
    isActive: true,
    isFeatured: false,
    variants,
    loadedStock,
  } as ProductInput);

describe("updateProduct variants", () => {
  beforeEach(() => vi.clearAllMocks());

  it("N7: keeps live stock the admin did not edit", async () => {
    const fake = setup([existing("M", 7)]); // loaded as 10, three sold since

    expect((await save([variant("M", 10)], { M: 10 })).success).toBe(true);

    expect(fake.find("select", "product_variant")[0].locked).toBe(true);
    expect(fake.find("update", "product_variant")[0].values?.stock).toBe(7);
    expect(fake.find("update", "product")[0].values?.totalStock).toBe(7);
  });

  it("N7: saves an edited stock that nothing else changed", async () => {
    const fake = setup([existing("M", 10)]);
    expect((await save([variant("M", 25)], { M: 10 })).success).toBe(true);
    expect(fake.find("update", "product_variant")[0].values?.stock).toBe(25);
    expect(fake.find("update", "product")[0].values?.totalStock).toBe(25);
  });

  it.each([
    ["an edited stock that also changed", [variant("M", 25)], { M: 10 }],
    ["a variant the form never loaded", [variant("M", 7)], {}],
    ["missing loaded stock", [variant("M", 7)], undefined],
    ["removing a size that changed", [variant("L", 1)], { M: 10 }],
  ])("N7: rejects %s", async (_name, variants, loaded) => {
    const fake = setup([existing("M", 7)]);

    const result = await save(variants, loaded);

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toMatch(/reload/i);
    expect(fake.writes()).toEqual([]);
  });

  it("N11: swaps SKUs through temporary ones", async () => {
    const fake = setup([existing("M", 1, "A"), existing("L", 1, "B")]);

    const result = await save(
      [variant("M", 1, "B"), variant("L", 1, "A")],
      { M: 1, L: 1 },
    );

    expect(result.success).toBe(true);
    const skus = fake
      .find("update", "product_variant")
      .map((q) => q.values?.sku as string);
    expect(skus).toHaveLength(4);
    expect(new Set(skus.slice(0, 2)).size).toBe(2);
    expect(skus.slice(0, 2)).not.toContain("A");
    expect(skus.slice(0, 2)).not.toContain("B");
    expect(skus.slice(2)).toEqual(["B", "A"]);
  });

  it("N11: frees removed and renamed SKUs before inserting", async () => {
    const fake = setup([existing("M", 1, "A"), existing("L", 1, "B")]);

    const result = await save(
      [variant("M", 1, "C"), variant("XL", 1, "B"), variant("S", 1, "A")],
      { M: 1, L: 1 },
    );

    expect(result.success).toBe(true);
    const ops = fake
      .writes()
      .filter((q) => q.table === "product_variant")
      .map((q) => q.op);
    expect(ops).toEqual(["delete", "update", "update", "insert", "insert"]);
    expect(fake.find("delete", "product_variant")[0].where?.params).toEqual([
      "id-L",
    ]);
  });

  it("keeps variants in place and saves the base variant flag", async () => {
    const fake = setup([existing("M", 1)]);
    await save([{ ...variant("M", 1), isPrimary: true }], { M: 1 });
    expect(fake.find("delete", "product_variant")).toEqual([]);
    expect(fake.find("insert", "product_variant")).toEqual([]);
    expect(fake.find("update", "product_variant")[0].values?.isPrimary).toBe(
      true,
    );
  });

  it.each([
    ["size", [variant("M", 1, "A"), variant("M", 1, "B")]],
    ["SKU", [variant("M", 1, "A"), variant("L", 1, "A")]],
  ])("rejects a duplicate %s", async (_name, variants) => {
    const fake = setup([existing("M", 1)]);
    expect((await save(variants, { M: 1 })).success).toBe(false);
    expect(fake.writes()).toEqual([]);
  });

  it("rejects an unknown product", async () => {
    const fake = setup([], { "select product": [] });
    expect((await save([variant("M", 1)], {})).success).toBe(false);
    expect(fake.writes()).toEqual([]);
  });
});
