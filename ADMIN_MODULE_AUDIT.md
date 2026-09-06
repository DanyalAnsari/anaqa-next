# Admin Module Audit

Audited: 2026-08-02

## Confirmed issues

### 2. The customer-role contract is inconsistent

- The database and Better Auth admin plugin set the default role to `customer`.
- Existing signup output has used `user`.
- Better Auth client types accept `user` and `admin`, while customer-management UI submits `customer` to `setRole`.
- Dashboard customer totals only count `role = "customer"`.

Impact: customer role assignment does not typecheck, and customer reporting can be inaccurate or empty. Define one role contract and configure Better Auth, the schema, UI filters, and reporting to match it.

### 3. Admin actions do not validate client-provided IDs

Category, collection, coupon, product, order, review, waitlist, and newsletter actions pass client-provided IDs directly to UUID database predicates.

Impact: malformed IDs can cause PostgreSQL UUID syntax errors. Validate every ID with Zod before querying or mutating.

### 6. Admin mutations do not invalidate storefront data

Product, category, collection, coupon, and review actions only revalidate admin routes. They do not invalidate the affected storefront product, shop, home, or product-detail data.

Impact: cached or ISR storefront views can remain stale after an admin change. Use concrete public paths or cache tags as part of each mutation.

### 7. List/data loaders contain repeated N+1 query patterns

- Dashboard recent orders runs two extra queries for each order.
- Category listing runs product-count and parent queries for each category.
- Product listing runs category and primary-image queries for each product.
- Order listing runs item-count and customer queries for each order.
- Review listing runs user and product queries for each review.
- Customer detail runs one item-count query for each recent order.

Impact: database round trips grow linearly with page size. Replace these with joins, grouped aggregates, or batched `inArray` queries.

### 9. Input contracts are duplicated and incomplete

Categories, coupons, and products define hand-written Zod schemas that drift from the Drizzle schema, while collection actions read `FormData` with only minimal checks.

Impact: schema drift is already visible elsewhere in the project. Use `drizzle-zod` as the base insert/update contract and extend it only for UI-specific rules.

## Validation limitation

`pnpm eslint app/admin` cannot be run because the project ESLint configuration crashes while serializing a circular plugin reference. This is a project tooling/configuration defect separate from the module findings.

## Confirmed healthy boundary

`app/admin/layout.tsx` correctly redirects unauthenticated visitors to login and non-admin users to the storefront. Admin server actions also independently perform an admin-session check; retain both layers when consolidating the helper.

## Remaining repair order

1. Migrate legacy `user` roles to `customer` and remove the client role compatibility cast.
2. Complete UUID validation coverage for all customer-management action inputs.
3. Add public invalidation for category and coupon mutations.
4. Batch dashboard, category, product, order, and customer-detail loaders.
5. Replace hand-written catalog contracts with Drizzle-Zod and repair the ESLint configuration.