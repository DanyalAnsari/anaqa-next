export const SHIPPING_THRESHOLD = 200;
export const SHIPPING_COST = 25;
export const VAT_RATE = 0.15;

export function calculateOrderTotals(subtotal: number) {
  const shipping = subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const tax = (subtotal + shipping) * VAT_RATE;
  return { shipping, tax, total: subtotal + shipping + tax };
}
