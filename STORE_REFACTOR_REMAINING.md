# Store Module Remaining Work

## Route loading and error UI

- [ ] Add route-specific `loading.tsx` skeletons for `cart`, `checkout`, `collections`, `products/[slug]`, `search`, and `contact`.
- [ ] Add route-specific `error.tsx` boundaries where recovery copy/actions should differ from the store-wide fallback.
- [ ] Keep the existing store-wide `loading.tsx` and `error.tsx` as fallbacks for routes without a specialized boundary.
- [ ] Ensure each loading skeleton matches its final route layout rather than using the generic product-grid fallback.

## Store data and component cleanup

- [ ] Replace remaining direct ImageKit URL concatenation in account routes with the shared ImageKit URL helper.
- [ ] Remove stale generated `.next` route types by starting Next dev/build, then rerun `pnpm typecheck`.
- [ ] Audit store route data reads for any remaining global image queries; use ID-scoped queries or joins.
- [ ] Replace `any` in `search/page.tsx` with the product-card DTO type.

## Checkout and payments

- [ ] Configure `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `NEXT_PUBLIC_APP_URL`.
- [ ] Finish Stripe Checkout session creation and signed webhook fulfillment before enabling card payments.
- [ ] Keep cash on delivery as the only enabled checkout payment method until Stripe webhook fulfillment is live.

## Validation

- [ ] Run `pnpm typecheck` after regenerating `.next` types.
- [ ] Exercise guest, authenticated, empty-cart, out-of-stock, checkout, and failed-action paths manually.
