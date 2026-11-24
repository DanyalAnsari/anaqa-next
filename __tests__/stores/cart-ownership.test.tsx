import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import { SyncCartState } from "@/app/(store)/checkout/[orderId]/_components/sync-cart-state";
import { syncLocalCartToDb } from "@/app/(store)/cart/actions";
import type { CartItemData } from "@/app/(store)/cart/_lib/types";
import {
  CartStoreProvider,
  useCartStore,
} from "@/components/providers/cart-store-provider";
import { defaultInitialCartState } from "@/stores/cartStore";

vi.mock("@/app/(store)/cart/actions", () => ({
  addToCart: vi.fn(),
  removeCartItem: vi.fn(),
  updateCartItemQuantity: vi.fn(),
  clearCart: vi.fn(),
  applyCoupon: vi.fn(),
  removeCoupon: vi.fn(),
  syncLocalCartToDb: vi.fn(),
}));

const item = (name: string): CartItemData => ({
  id: name,
  variantId: name,
  productId: `product-${name}`,
  sku: name,
  productName: name,
  productSlug: name,
  productIsActive: true,
  price: 100,
  currentStock: 5,
  imageFilePath: null,
  imageAlt: name,
  size: "M",
  quantity: 1,
});

function save(names: string[], isGuest?: boolean, couponCode: string | null = null) {
  localStorage.setItem(
    "anaqa_cart",
    JSON.stringify({
      state: { items: names.map(item), couponCode, isGuest },
      version: 0,
    }),
  );
}

const saved = () => JSON.parse(localStorage.getItem("anaqa_cart")!).state;

function serverCart(names: string[]) {
  vi.mocked(syncLocalCartToDb).mockResolvedValue({
    success: true,
    data: { items: names.map(item), couponCode: null },
  } as never);
}

const syncResults: unknown[] = [];
function Cart() {
  const syncCart = useCartStore((s) => s.syncWithDb);
  const items = useCartStore((s) => s.items);
  const coupon = useCartStore((s) => s.couponCode);
  return (
    <>
      <div data-testid="cart">{items.map((i) => i.id).join(",")}</div>
      <div data-testid="coupon">{coupon}</div>
      <button onClick={async () => syncResults.push(await syncCart())}>sync</button>
    </>
  );
}

const tree = (
  isAuthenticated: boolean,
  names: string[] = [],
  children: React.ReactNode = null,
) => (
  <CartStoreProvider
    isAuthenticated={isAuthenticated}
    initialState={{ ...defaultInitialCartState, items: names.map(item) }}
  >
    {children}
    <Cart />
  </CartStoreProvider>
);

const clickSync = () => screen.getByText("sync").click();

const cart = () => screen.getByTestId("cart").textContent;

describe("cart ownership", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    syncResults.length = 0;
    serverCart([]);
  });

  it.each([false, undefined])(
    "3: bought items do not return for a signed-in user (marker %s)",
    async (marker) => {
      save(["bought"], marker);
      render(tree(true));
      await act(async () => {});

      expect(cart()).toBe("");
      expect(syncLocalCartToDb).not.toHaveBeenCalled();
      // Otherwise they would return if the session later expires
      expect(saved()).toMatchObject({ items: [], isGuest: false });
    },
  );

  it("23: server items and coupon replace local ones", async () => {
    save(["deleted-elsewhere"], false, "OLD");
    render(tree(true, ["server"]));
    await act(async () => {});

    expect(cart()).toBe("server");
    expect(screen.getByTestId("coupon").textContent).toBe("");
    expect(syncLocalCartToDb).not.toHaveBeenCalled();
  });

  it("23: syncs a saved guest cart once, even with server items", async () => {
    save(["guest"], true);
    serverCart(["server", "guest"]);

    const first = render(tree(true, ["server"]));
    await waitFor(() => expect(cart()).toBe("server,guest"));
    expect(
      vi.mocked(syncLocalCartToDb).mock.calls[0][0].map((i) => i.variantId),
    ).toContain("guest");
    expect(saved().isGuest).toBe(false);

    first.unmount();
    render(tree(true, ["server", "guest"]));
    await act(async () => {});
    expect(syncLocalCartToDb).toHaveBeenCalledOnce();
  });

  it("syncs once when signing in overlaps with the layout refresh", async () => {
    save(["guest"], true);
    serverCart(["guest"]);
    const view = render(tree(false));

    await act(async () => {
      clickSync();
      view.rerender(tree(true));
    });

    expect(syncLocalCartToDb).toHaveBeenCalledOnce();
    expect(cart()).toBe("guest");
  });

  it("keeps a guest cart for retry when the sync fails", async () => {
    save(["guest"], true);
    vi.mocked(syncLocalCartToDb).mockResolvedValue({
      success: false,
      error: "down",
    });
    render(tree(false));
    await act(async () => {
      clickSync();
    });

    expect(cart()).toBe("guest");
    expect(saved().isGuest).not.toBe(false);
  });

  it("handles a rejected sync and allows a retry", async () => {
    save(["guest"], true);
    vi.mocked(syncLocalCartToDb).mockRejectedValueOnce(new Error("offline"));
    serverCart(["guest"]);
    render(tree(false));
    await act(async () => {
      clickSync();
    });
    expect(syncResults.at(-1)).toMatchObject({ success: false });
    await act(async () => {
      clickSync();
    });
    expect(syncResults.at(-1)).toMatchObject({ success: true });
  });

  it.each([true, undefined])(
    "keeps a guest's cart while signed out (marker %s)",
    (marker) => {
      save(["guest"], marker);
      render(tree(false));
      expect(cart()).toBe("guest");
    },
  );

  it("hides an account's cart once its session has ended", () => {
    save(["account"], false);
    render(tree(false));
    expect(cart()).toBe("");
  });

  it("empties the cart when signed out without a reload", async () => {
    const view = render(tree(true, ["account"]));
    view.rerender(tree(false));
    await act(async () => {});

    expect(cart()).toBe("");
    expect(saved()).toMatchObject({ items: [], isGuest: true });
  });

  it("N5: the confirmation page shows the server cart", async () => {
    const confirmed = {
      id: "cart-1",
      items: [item("current")],
      couponCode: "SAVE20",
      itemCount: 1,
      subtotal: 100,
    };
    render(
      tree(true, ["old"], <SyncCartState cart={confirmed as never} />),
    );
    await act(async () => {});

    expect(cart()).toBe("current");
    expect(screen.getByTestId("coupon").textContent).toBe("SAVE20");
    expect(syncLocalCartToDb).not.toHaveBeenCalled();
  });
});
