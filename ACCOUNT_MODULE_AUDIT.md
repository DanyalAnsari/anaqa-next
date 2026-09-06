# Account Module Audit

Audited: 2026-08-02

## Confirmed issues

### 3. Order history over-fetches order items

`app/account/orders/page.tsx` fetches every `orderItem` row, then only groups items for the current user's orders in memory.

Impact: unnecessary database work that scales with all historical orders. Query items using the current page's order IDs.

### 4. Product-image queries are globally scoped

Wishlist, reviews, and waitlist pages fetch every primary product image, then map only the images needed for the signed-in user’s records.

Impact: avoidable database work. Restrict with `inArray(productImage.productId, productIds)`.

### 5. Wishlist has a dead image query

`app/account/wishlist/page.tsx` executes an `images` query whose result is never used, then runs another global primary-image query.

Impact: redundant database request and a TypeScript unused-variable error.

### 9. ImageKit URL construction bypasses the shared builder

Wishlist, reviews, and waitlist manually concatenate `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` with stored paths.

Impact: these views bypass the current ImageKit URL handling and transformation logic.

## Validation limitation

`pnpm eslint app/account` cannot run because the project ESLint configuration crashes while serializing a circular plugin reference. This needs a separate tooling/configuration repair before lint can validate the module.

## Remaining repair order

1. Scope order-item reads and product-image queries to the current user's records.
2. Remove the redundant wishlist image query.
3. Repair the ESLint configuration and rerun account lint.