# Anāqa Project Roadmap & Issue Tracker

Persistent task list and roadmap tracking identified bugs, missing features, and code quality improvements across the codebase.

---

## 1. High-Priority Bugs & Logic Flaws

- [x] **Fix Checkout Coupon Discount Calculation**
  - **File:** [`app/(store)/checkout/_lib/actions.ts:121`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/app/%28store%29/checkout/_lib/actions.ts#L121)
  - **Status:** Resolved. Active coupons validated against subtotal, discount deducted from total, and coupon usage records created.

- [x] **Preserve Product Image URL in Order Items**
  - **File:** [`app/(store)/checkout/_lib/actions.ts:153`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/app/%28store%29/checkout/_lib/actions.ts#L153)
  - **Status:** Resolved. Joined `productImage` in checkout queries and saved primary thumbnail into `orderItem.imageUrl`.

- [x] **Enforce `force-dynamic` on Admin Dashboard Page**
  - **File:** [`app/admin/page.tsx`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/app/admin/page.tsx)
  - **Status:** Resolved. Added `export const dynamic = "force-dynamic"`.

- [x] **Add Safe Fallback for Email Transporter in Development**
  - **File:** [`lib/mail.ts:25-34`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/lib/mail.ts#L25-L34)
  - **Status:** Resolved. Added non-crashing mock fallback and console logging when `RESEND_API_KEY` is not present.

---

## 2. Functional Gaps & Incomplete Features

- [x] **Online Card Payments (Stripe Checkout Sessions & Webhooks)**
  - **Status:** Completed.
    - Added [`lib/stripe.ts`](file:///c:/Users/Danyal%20Ansari/Projects/anaqa-next/lib/stripe.ts) with configured Stripe SDK client.
    - Updated [`app/(store)/checkout/_lib/validations.ts`](file:///c:/Users/Danyal%20Ansari/Projects/anaqa-next/app/%28store%29/checkout/_lib/validations.ts) and [`checkout-form.tsx`](file:///c:/Users/Danyal%20Ansari/Projects/anaqa-next/app/%28store%29/checkout/_components/checkout-form.tsx) to support both "Credit / Debit Card (Stripe)" and "Cash on delivery".
    - Integrated Stripe Checkout Session creation into [`app/(store)/checkout/_lib/actions.ts`](file:///c:/Users/Danyal%20Ansari/Projects/anaqa-next/app/%28store%29/checkout/_lib/actions.ts) handling items, discounts, shipping, and VAT.
    - Created verified webhook route at [`app/api/webhooks/stripe/route.ts`](file:///c:/Users/Danyal%20Ansari/Projects/anaqa-next/app/api/webhooks/stripe/route.ts) handling `checkout.session.completed` and `payment_intent.payment_failed` with automatic order status transitions and transactional email dispatch.

- [x] **Storefront Wishlist Integration**
  - **Status:** Completed. Interactive heart icon button embedded on product cards with instant optimistic state and auth guard.

- [x] **Storefront Waitlist Triggers for Out-of-Stock Variants**
  - **Status:** Completed. Customers can select sold-out size variants to trigger the waitlist modal directly from the product page.

- [x] **Transactional Order Confirmation Email**
  - **Status:** Completed. Created `OrderConfirmationEmail` template with Anāqa luxury styling and wired asynchronous dispatch upon order placement.

- [x] **Mandatory Account Creation for Checkout (No Guest Checkout)**
  - **Status:** Enforced per design directive. Unauthenticated visitors are redirected to `/auth/sign-in?callbackUrl=/checkout`. Checkout actions strictly verify active user session.

---

## 3. Code Health & Lint Cleanup

- [x] **Resolve Synchronous `setState` Inside `useEffect`**
  - **Files:**
    - [`hooks/use-mobile.ts:16`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/hooks/use-mobile.ts#L16)
    - [`hooks/use-shop-params.ts:38`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/hooks/use-shop-params.ts#L38)
    - [`components/ui/magnet.tsx:33`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/components/ui/magnet.tsx#L33)
  - **Status:** Resolved. Migrated `useIsMobile` to `useSyncExternalStore`, updated `useShopParams` to render-time state adjustment, and eliminated synchronous effect resets in `Magnet`.

- [x] **Clean Up Render-Time Ref Mutations in Standalone UI Primitives**
  - **Files:** `components/ui/shiny-text.tsx`, `components/ui/spotlight-card.tsx`, `components/ui/star-border.tsx`, `components/ui/waves.tsx`, `components/ui/animated-list.tsx`, `components/ui/aurora.tsx`, `components/ui/card-swap.tsx`, `components/ui/gradient-text.tsx`
  - **Status:** Resolved. Moved direct `settingsRef.current = ...` mutations into `useEffect` hooks across all visual components to align with React 19 compiler rules.

- [x] **Resolve React 19 Compiler Linting & Type Narrowing**
  - **Files:** `components/ui/sidebar.tsx`, `components/ui/border-glow.tsx`, `components/shared/theme-toggle.tsx`, `app/(store)/products/[slug]/_components/product-action.tsx`, `app/(store)/shop/_components/shop-content.tsx`, `components/layout/mobile-nav.tsx`, `components/layout/user-menu.tsx`, `eslint.config.mjs`
  - **Status:** Resolved. Eliminated render-time `Math.random()` and synchronous effect state sets, converted theme toggle to `useSyncExternalStore`, typed action results and filters, added missing JSX keys, and brought ESLint errors down to 0 across the entire workspace.

---

## 4. Completed Architecture Upgrades

- [x] **Storefront Query Caching & Tag-Based Invalidation (`unstable_cache`)**
  - Configured centralized cache tags in [`lib/cache/tags.ts`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/lib/cache/tags.ts).
  - Implemented tag-based revalidation with Next.js 16 `"max"` profile in [`lib/cache/revalidate.ts`](file:///C:/Users/Danyal%20Ansari/Projects/anaqa-next/lib/cache/revalidate.ts).
  - Cached storefront DAL queries across Home, Product Detail, Reviews, Related Products, Collections, Search, and Shop Filter options.
  - Wired invalidations to admin product, category, and review mutation server actions.
- [x] **Zod v4 Schema Modernization**
  - Modernized all schemas across the codebase eliminating deprecated chained methods (`.string().uuid()` -> `.uuid()`, `.string().email()` -> `.email()`).
