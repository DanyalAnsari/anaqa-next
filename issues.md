# Code Review Issues

Second review: 2026-11-24, branch `refactor`, on top of `d0b20d1` plus uncommitted changes.
Found by reading code; not tested against a live database or Stripe. "Fix" steps are proposals that have not been implemented yet.

Current checks: build passes, `tsc` passes, 461/461 tests pass, ESLint has 2 errors and 11 warnings.

---

## Instructions for the AI agent

Read this section before changing anything.

### Rules

1. Read `AGENTS.md` first. Use `pnpm` only. Read the relevant file in `node_modules/next/dist/docs` before changing Next.js behavior.
2. The working tree has **uncommitted work that must be kept**. Never run `git reset`, `git checkout -- <file>`, `git restore`, `git stash` or `git clean`. Do not commit or push unless the user asks.
3. Work on **one batch at a time**, in order. Stop after each batch and report. Wait for the user to say continue.
4. Only change what the issue needs. No refactoring, renaming, reformatting or new dependencies.
5. Read the whole function and its callers before editing. Line numbers may have moved, so search for the code.
6. If the code does not match the description here, stop and tell the user. Do not guess.
7. Issues marked **ASK** need a user decision. Do not start them without an answer.
8. Never run `db:migrate`, `db:push`, `db:seed` or any `:prod` script. Do not edit existing migration files. No fix in batches 1-6 needs a schema change.
9. Do not read, print or edit real `.env` files. Never call live Stripe or Resend; mock them in tests.
10. Do not use `any`, `@ts-ignore`, `eslint-disable`, skipped tests or weakened assertions to make a check pass.

### Steps for each issue

1. Write a regression test in `__tests__/` that covers the bug. Run it and confirm it **fails** for the expected reason.
2. Make the smallest fix.
3. Run that test and confirm it passes: `pnpm vitest run <test-file>`.
4. Change `[ ]` to `[x]` here only after the test passes.

### At the end of each batch

Run all four; all must pass with no new ESLint warnings:

```
pnpm vitest run
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```

ESLint cannot pass until Batch 0 is done. If a build reports a corrupted file in `.next`, ask the user to stop the dev server, then delete `.next` and retry.

Report: issues fixed, files changed, tests added, check results, and anything not done. Report failures honestly.

---

## Batch 0: Lint

- [x] **B4.** Remove the two `any` types.
  - `app/admin/customers/_lib/queries.ts:51`: handle together with issue 25 if simpler.
  - `app/admin/products/[id]/edit/_lib/actions.ts:106`: type the `Set` so no cast is needed.

## Batch 1: Order cancellation (critical)

Create one shared helper, for example `lib/orders/cancel.ts`, that takes a transaction, the order ID and a history note. Batch 2 reuses it. It must do all of this in the given transaction:

1. Update the order to `cancelled` with a `WHERE` on the order ID **and** the expected current status, plus any payment condition the caller needs. Use `.returning()`. If no row returns, stop and report "not cancelled" without touching stock.
2. Add stock back to `productVariant.stock` and `product.totalStock`.
3. Decrease `soldCount`, never below 0 (see N13).
4. If the order used a coupon, decrease `usedCount` (never below 0) and delete **one** `couponUsage` row for that coupon **and that order's user**.
5. Insert the status history row.

- [x] **N1. Cancelling one order wipes coupon usage for all customers** (`app/admin/orders/_lib/actions.ts`, `updateOrderStatus`). The delete filters only by `couponId`.
  - Fix: step 4. Select one usage row ID by `couponId` and `userId` (latest `usedAt`), then delete by that ID.
  - Test: two users used the coupon; cancelling one user's order leaves the other's row.
- [x] **N2. Failed refunds are recorded as refunded** (same function). `refunded` is saved before Stripe is called and the error is only logged.
  - Fix: for a paid card order, lock the order row, then call `stripe.refunds.create` inside the transaction **before** any write. No fixed `idempotencyKey`: Stripe would replay a failed refund for 24 hours, and a second full refund is rejected anyway. Treat Stripe's `charge_already_refunded` as success. On any other error, change nothing and return an error to the admin. Set `refunded` only after success.
  - If the refund works but the database update then fails, log it clearly and return an error; retrying must be safe.
  - Test: refund rejects, order is unchanged and the action returns `success: false`.
- [x] **N6. Two cancellations at once restore stock twice.** Status is read outside the transaction.
  - Fix: step 1. Also make the normal (non-cancel) status update conditional on the current status.
  - Test: if the conditional update returns no row, stock and coupon are not touched.
- [x] **N13 / 8. `soldCount` is lowered on cancel but never raised.**
  - Fix: in `placeOrder` (`app/(store)/checkout/_lib/actions.ts`), increase `soldCount` in the same update that lowers `totalStock`.

## Batch 2: Checkout and Stripe (critical)

Do these together; they depend on each other and on the Batch 1 helper.

- [x] **4 / 9. A Stripe failure loses the stock and cart.** The order is committed before Stripe is called, then the user is told to try again with an empty cart.
  - Fix, in `placeOrder`:
    - For card orders, do not delete cart items in the transaction. Keep that delete for COD.
    - Set `expires_at` on the Stripe session to slightly over 30 minutes from now (Stripe's minimum is 30 minutes).
    - If creating the Stripe coupon or session fails, call the cancel helper and return a generic error. Do not catch Next.js redirects here.
  - In the webhook, when a card payment succeeds, remove the ordered items from that user's cart in the same transaction. Keep items added after ordering: subtract the ordered quantity and delete rows that reach 0.
  - Clear `cart.couponCode` when the order is completed: in the transaction for COD, in the webhook for card. Only clear it if it still equals the order's coupon.
  - Test: session creation rejects, so the order is cancelled, stock restored and cart kept.
- [x] **N3. Expired sessions lose stock permanently** (`app/api/webhooks/stripe/route.ts`, `checkout.session.expired`).
  - Fix: use the cancel helper, requiring status `pending` and payment not `paid`; also set `paymentStatus` to `failed`.
- [x] **N4. Customers can pay for a cancelled order.** The webhook ignores payment on a cancelled order, so the customer is charged with no refund.
  - Fix: if a paid session arrives for a cancelled order, refund its payment intent with an idempotency key, then save the intent ID, `refunded` and a history note. If the refund fails, return 500 so Stripe retries.
- [x] **6. Webhook gaps.**
  - Add `payment_intent_data: { metadata: { orderId } }` in `placeOrder`; without it `payment_failed` never finds the order.
  - In `payment_failed`, update only if the order is `pending` and not already `paid`.
  - In `checkout.session.completed`, make the paid update conditional inside the transaction (`status = pending`, not `paid`) and stop if no row returns, so duplicate events are harmless. If no row returned because the order was just cancelled, use the N4 refund path.
  - Send the email only if the update happened.

- [x] **N19.** (New) After leaving Stripe, the unpaid order holds its stock and coupon use for up to 31 minutes. Retrying with the last unit or a single-use coupon is refused until then.
  - Decided: a new order cancels the customer's earlier unpaid card orders. A late payment on one is refunded automatically.

## Batch 3: Cart

- [x] **3 / 23. Bought or deleted items return to the cart** (`stores/cartStore.ts`, `components/providers/cart-store-provider.tsx`). The merge adds localStorage items to server items, and the provider syncs whenever the DB cart is empty.
  - Fix: save an `isGuest` marker with the persisted cart. For signed-in users, server items replace local items. Sync local items once, only if the saved cart is marked guest, then clear the marker. Remove the `hasClientTempItems` ID check.
  - Carts saved before this change have no marker. For a signed-in user, treat them as not guest.
  - Make sure sign-in and OTP verification (auto sign-in) both sync a guest cart.
  - Tests: signed-in + empty server cart + old local items = empty cart; guest cart + sign-in = synced once.
- [x] **N5. Opening an old confirmation page empties the current cart** (`app/(store)/checkout/[orderId]/_components/copy-order-number.tsx`).
  - Fix: remove `clearItems()` there. On the page, load `getCartData(session.user.id)` and pass it to a small client component that calls `setItems` and `setCouponCode`. Never clear the database cart from this page.
- [x] **10. Coupons are inconsistent.**
  - Put the discount calculation and eligibility checks in one shared function; use it in `applyCoupon`, the checkout preview and `placeOrder`.
  - `applyCoupon` must check the minimum purchase and return an error if no cart row was updated.
  - Cart and drawer totals must include the discount.
  - Guests must see "Sign in to use a coupon", not "Applied".
  - In `placeOrder`, increase `usedCount` with a `WHERE usedCount < usageLimit` and `.returning()`; if no row returns, fail the order. Lock the coupon row (`.for("update")`) before counting per-user usage.
  - Done in Batch 2: `placeOrder` returns an error if a saved coupon is no longer valid.
- [x] **14. Order total can differ from what was shown.** The cart uses the saved price and the order uses the live price; inactive products are silently dropped.
  - Fix: show live `product.price` in `getCartData`. In `placeOrder`, return an error if any cart item is inactive. Submit the total the user saw as a hidden field and return "Prices changed, please review" if it differs from the server total. Never use the submitted value for charging.

## Batch 4: Security

Read the `better-auth` skills in `.agents/skills/` first.

- [x] **N8. Open redirect** (`app/auth/sign-in/_components/sign-in-form.tsx`). `/\evil.com` passes the check.
  - Fix: accept the value only if it starts with `/` and `new URL(value, location.origin).origin === location.origin`, in a `try/catch`; otherwise use `/`. Push the parsed path, query and hash. Test `//evil.com`, `/\evil.com`, `https://evil.com`, `javascript:alert(1)` and `/checkout?a=1`.
- [x] **N9 / 1. Users can delete other users' avatars** (`app/account/profile/_lib/actions.ts`, `CleanOldProfileImage`). Users control `image`.
  - Fix: delete only if the URL matches exactly `/avatars/<filename>` with no slashes or `..` in the filename, and the filename starts with `${user.id}-`.
- [x] **N17.** `lib/storage.ts`: compare with `PUBLIC_ROOT + path.sep`. Same for any avatar folder check left after N9.
- [x] **N18. Stale session cookie blocks the sign-in page** (`proxy.ts`). It redirects whenever a cookie exists, without validating it.
  - Fix: remove the redirect from the proxy and use the existing `redirectIfAuthenticated` in the sign-in, sign-up and forgot-password pages or layout. A revoked session must be able to open sign-in.
- [x] **N14.** `lib/stripe.ts`: when `STRIPE_SECRET_KEY` is missing in production, fail clearly at first use instead of using the dummy key. `pnpm build` must still work without it.
- [x] **18. Redirects are swallowed.** `requireAdmin` and `requireUserSession` run inside `try/catch` in account and admin actions.
  - Fix: `unstable_rethrow(error)` from `next/navigation` as the first line of each such `catch`. Check every `_lib/actions.ts` under `app/account` and `app/admin`. If tests mock `next/navigation`, add it to the mock.
- [x] **27. Raw errors shown to users.** (`placeOrder` is done; do not change it.) In `placeOrder` and other actions, show messages only from `AppError`; log the rest and return a generic message. Change deliberate user-facing `throw new Error(...)` to the right `AppError` class.

## Batch 5: Admin and uploads

- [x] **N7. Editing a product overwrites live stock** (`app/admin/products/[id]/edit/_lib/actions.ts`).
  - Fix: the form submits the stock it originally loaded. Inside the transaction, lock the variants; keep the live stock where the admin did not edit it; if they edited a stock that also changed, return "Stock changed, reload and try again" instead of saving. Then recalculate `product.totalStock` from the saved variants.
- [x] **N11 / 5. Reusing or swapping a SKU between sizes fails.**
  - Fix: delete removed sizes first, then set temporary unique SKUs on kept variants whose SKU changes, then write the final SKUs, then insert new sizes.
- [x] **N10.** `uploadAvatar` deletes the old avatar too early. Order must be: save the new file, update the user, then delete the old file. If the update fails, delete only the new file. Image processing errors must return a friendly message.
- [x] **N16 / 15.** `next.config.ts`: set `bodySizeLimit` to `"6mb"`.
- [x] **25.** `app/admin/customers/_lib/queries.ts`: status is dropped when a role is selected. Better Auth `listUsers` takes one filter, so query the `user` table with Drizzle and combine search, role and status. Keep the same result shape, total and pagination. Treat a null `banned` as active, and verify the page still requires an admin.
- [x] **26.** Validate order IDs (UUID), admin filters and page numbers before querying. Bad IDs return `notFound()`; bad filters use defaults.
- [x] **29.** The coupon edit form uses `toISOString().slice(0, 16)`, so saved times shift. Convert to local time for `datetime-local` and back to an ISO instant in the browser before submitting. Opening and saving unchanged must not change the dates.
- [x] **N15.** `lib/auth.ts`: account deletion removes reviews without updating product ratings. Recalculate rating and count for each affected product, reusing the logic in `app/admin/reviews/_lib/actions.ts`.

## Batch 6: Email

- [x] **20.** `lib/mail.ts`: `sendMail` must check the `{ error }` Resend returns and log it. Await sends, or use `after()` from `next/server` where the response should not wait. For password reset, do not let timing reveal whether an account exists.
- [x] **N12.** Newsletter: use `Promise.allSettled`, count successes and failures, and return both. Do not abort on one failure. Show the admin both counts.
- [x] **28.** Up to three OTP emails per unverified sign-in (server `sendOnSignIn`, sign-in form, verify page). Keep one automatic send, on the server, plus the manual resend button. First verify in the Better Auth source that `sendOnSignIn` sends the OTP in this setup.

## Batch 7: ASK the user first

- [x] **7.** Should `confirmed` be the last status that can be cancelled, and should refunds also be possible after shipping?
  - Decided: allow cancelling/refunding after shipping (`processing`, `shipped`, `delivered`) and support damaged-item refunds without restoring sellable stock (`damaged` flag / `restoreInventory: false`), plus marking paid COD orders as `refunded`.
- [x] **15.** Where will this be hosted? Files written to `public/` are lost on serverless hosts; object storage would be needed.
  - Decided: demo app hosted on Vercel keeping `public/` storage (no code change needed).
- [x] **16.** Account deletion fails for sessions over 24 hours old. Ask for a password, send a confirmation email, or require a new sign-in?
  - Decided: on `SESSION_EXPIRED`, `DangerZone` signs out and redirects to `/auth/sign-in?callbackUrl=/account/profile` for fresh authentication.
- [x] **21.** Migration `0004` renames `product_id` to `product_variant_id` without converting values, and `0002` drops `product_image` while schema and seed use it. Has any database with real data run these? Do not edit migrations until answered.
  - Decided: local DB already ran `0002` and `0004` (no real data); kept migrations untouched and removed dropped `productImage` from schema, relations, and seed.
- [x] **22.** The contact form only logs the sender and subject, so messages are lost. Send by email (which address?) or store in the database?
  - Decided: store contact form submissions in the database (`contactMessage` table).

---

## Already fixed (do not redo)

B1-B3, 2 (avatar XSS), 11 (doubled quantities), 13 (nested form), 17 (admin cookie cache), 19 (`server-only` mail), 24 (cart row HTML), 30 (`deletedAt` input), 31 (unknown category), 32 (`.env.production`), and the main parts of 1, 5, 12 and 29. COD orders are now marked paid on delivery (part of 8).
