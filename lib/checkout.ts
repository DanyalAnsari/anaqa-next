export const SHIPPING_THRESHOLD = 200;
export const SHIPPING_COST = 25;
export const VAT_RATE = 0.15;

export function calculateOrderTotals(subtotal: number, discount = 0) {
  const safeDiscount = Math.min(Math.max(0, discount), subtotal);
  const discountedSubtotal = Math.max(0, subtotal - safeDiscount);
  const shipping = discountedSubtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const tax = (discountedSubtotal + shipping) * VAT_RATE;
  return {
    shipping,
    tax,
    discount: safeDiscount,
    total: discountedSubtotal + shipping + tax,
  };
}

