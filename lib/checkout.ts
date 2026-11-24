export const SHIPPING_THRESHOLD = 200;
export const SHIPPING_COST = 25;
export const VAT_RATE = 0.15;

// Amounts are stored and charged in halalas, so round each part
const roundMoney = (value: number) => Math.round(value * 100) / 100;

export function calculateOrderTotals(subtotal: number, discount = 0) {
  const safeDiscount = Math.min(Math.max(0, discount), subtotal);
  const discountedSubtotal = Math.max(0, subtotal - safeDiscount);
  const shipping = discountedSubtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const tax = roundMoney((discountedSubtotal + shipping) * VAT_RATE);
  return {
    shipping,
    tax,
    discount: safeDiscount,
    total: roundMoney(discountedSubtotal + shipping + tax),
  };
}

