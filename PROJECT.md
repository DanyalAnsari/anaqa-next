# Anāqa Project Roadmap & Issue Tracker

Persistent task list and roadmap tracking identified bugs, missing features, and code quality improvements across the codebase.

---

## 1. High-Priority Bugs & Logic Flaws

- [ ] **Fix Checkout Coupon Discount Calculation**
  - **File:** [`app/(store)/checkout/_lib/actions.ts:121`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/app/%28store%29/checkout/_lib/actions.ts#L121)
  - **Issue:** `placeOrder` fetches `userCart.couponCode`, but hardcodes `discount: "0"` in the order creation payload.
  - **Fix:** Validate active coupon against subtotal, calculate discount amount, apply to order `total`, and increment `coupon.usedCount`.

- [ ] **Preserve Product Image URL in Order Items**
  - **File:** [`app/(store)/checkout/_lib/actions.ts:153`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/app/%28store%29/checkout/_lib/actions.ts#L153)
  - **Issue:** `orderItem.imageUrl` is hardcoded to `null` on checkout, causing customer and admin order detail pages to render empty image placeholders.
  - **Fix:** Join `productImage` in the checkout transaction query and store primary image URL in `orderItem.imageUrl`.

- [ ] **Enforce `force-dynamic` on Admin Dashboard Page**
  - **File:** [`app/admin/page.tsx`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/app/admin/page.tsx)
  - **Issue:** Next.js tries to statically prerender `/admin` during `next build`, throwing `Failed to fetch revenue chart data` database errors when building in environments without live DB access.
  - **Fix:** Add `export const dynamic = "force-dynamic"` to `app/admin/page.tsx`.

- [ ] **Add Safe Fallback for Email Transporter in Development**
  - **File:** [`lib/mail.ts:25-34`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/lib/mail.ts#L25-L34)
  - **Issue:** `sendMail()` calls `resend.emails.send` without verifying if `RESEND_API_KEY` is defined or catching errors, causing unhandled promise rejections on auth flows.
  - **Fix:** Guard against missing API key in development (log to console instead) and wrap API calls in try/catch.

---

## 2. Functional Gaps & Incomplete Features

- [ ] **Online Card Payments (Stripe)**
  - **Context:** `stripe` (`^22.3.2`) is installed in `package.json`, but checkout only supports Cash on Delivery (`paymentMethod: "cod"`).
  - **Scope:**
    - Create Stripe Checkout or PaymentIntent Server Actions.
    - Add Stripe Elements / Card input option to [`app/(store)/checkout/_components/checkout-form.tsx`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/app/%28store%29/checkout/_components/checkout-form.tsx).
    - Implement webhook route handler at [`app/api/webhooks/stripe/route.ts`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/app/api/webhooks/stripe/route.ts) to verify payment signatures and transition order status to `paid`.

- [ ] **Storefront Wishlist Integration**
  - **Context:** Database schema and account management (`/account/wishlist`) exist, but customers cannot add items to their wishlist from the storefront.
  - **Scope:**
    - Add interactive heart icon button to [`components/shared/product-card.tsx`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/components/shared/product-card.tsx).
    - Add "Save to Wishlist" action button on [`app/(store)/products/[slug]/_components/product-action.tsx`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/app/%28store%29/products/%5Bslug%5D/_components/product-action.tsx).

- [ ] **Storefront Waitlist Triggers for Out-of-Stock Variants**
  - **Context:** Schema and backend actions (`joinWaitlist`) exist in [`app/account/waitlist/_lib/actions.ts`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/app/account/waitlist/_lib/actions.ts), but out-of-stock items on product pages simply disable the purchase button.
  - **Scope:**
    - Display "Join Waitlist / Notify Me" modal when a user selects an out-of-stock size variant on the product detail page.

- [ ] **Transactional Order Confirmation Email**
  - **Context:** React Email templates exist for auth (`password-reset`, `verification-mail`), but no order receipt email exists.
  - **Scope:**
    - Create `OrderConfirmationEmail` template in [`components/emails/order-confirmation.tsx`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/components/emails).
    - Dispatch confirmation email asynchronously upon successful order creation in `placeOrder`.

- [ ] **Guest Checkout Support**
  - **Context:** Checkout currently blocks unauthenticated users via `requireUserSession`.
  - **Scope:** Allow customers to complete orders using guest email and shipping details without forced account creation.

---

## 3. Code Health & Lint Cleanup

- [ ] **Resolve Synchronous `setState` Inside `useEffect`**
  - **Files:**
    - [`hooks/use-mobile.ts:16`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/hooks/use-mobile.ts#L16)
    - [`hooks/use-shop-params.ts:38`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/hooks/use-shop-params.ts#L38)
    - [`components/ui/magnet.tsx:33`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/components/ui/magnet.tsx#L33)
  - **Fix:** Derive state during render or use `useSyncExternalStore` for media queries to comply with React 19 compiler guidelines.

- [ ] **Clean Up Render-Time Ref Mutations in Standalone UI Primitives**
  - **Files:** `components/ui/shiny-text.tsx`, `components/ui/spotlight-card.tsx`, `components/ui/star-border.tsx`, `components/ui/waves.tsx`
  - **Fix:** Move `settingsRef.current = ...` updates into `useLayoutEffect` / `useEffect` or pass props directly.

- [ ] **Type Narrowing (`@typescript-eslint/no-explicit-any`)**
  - **Scope:** Replace 284 instances of `any` across test suites, Drizzle query transformers, and API wrappers with explicit interfaces or `unknown`.

---

## 4. Completed Architecture Upgrades

- [x] **Storefront Query Caching & Tag-Based Invalidation (`unstable_cache`)**
  - Configured centralized cache tags in [`lib/cache/tags.ts`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/lib/cache/tags.ts).
  - Implemented tag-based revalidation with Next.js 16 `"max"` profile in [`lib/cache/revalidate.ts`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/lib/cache/revalidate.ts).
  - Cached storefront DAL queries across Home, Product Detail, Reviews, Related Products, Collections, Search, and Shop Filter options.
  - Wired invalidations to admin product, category, and review mutation server actions.
- [x] **Zod v4 Schema Modernization**
  - Modernized all schemas across the codebase eliminating deprecated chained methods (`.string().uuid()` -> `.uuid()`, `.string().email()` -> `.email()`).
