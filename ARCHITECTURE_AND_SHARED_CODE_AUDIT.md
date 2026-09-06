# Architecture and Shared-Code Audit

Audited: 2026-07-29

## Guiding rule

Keep feature-specific queries, actions, and UI beside their route. Move only stable, cross-feature primitives into `lib`. A broad `lib` dumping ground would reproduce the current drift in a different folder.

## Shared primitives to extract or consolidate

| Concern | Current duplication | Recommended owner |
| --- | --- | --- |
| Server session | Direct `auth.api.getSession({ headers: await headers() })` throughout store, account, and admin | `lib/auth/server.ts`: `getServerSession`, `requireUser`, `requireAdmin` |
| Role contract | Raw string checks for `admin`, `customer`, and `user` | `lib/auth/roles.ts`: canonical role union, `isAdmin`, role constants |
| Action results | Repeated `Result` / `ActionResult` discriminated unions | `lib/actions/result.ts`: shared `ActionResult<T>` and helpers |
| UUID validation | Client IDs are passed directly to database predicates | `lib/validations/common.ts`: `uuidSchema`, `parseActionId` |
| Drizzle validation | Hand-written schemas duplicate database constraints | `lib/validations/<feature>.ts`: extend `drizzle-zod` insert/update schemas |
| Slug creation | Repeated `slugify` in admin actions and form dialogs | `lib/slug.ts`: one `slugify` function; keep feature-specific uniqueness suffix generation local |
| ImageKit URLs | `lib/imagekit-client.ts`, `components/ui/image.tsx`, and manual endpoint concatenation all build URLs | Keep URL generation only in `lib/imagekit-client.ts`; UI components should call it |
| Image components | Generic `OptimizedImage`, `AvatarImage`, `ProductImage` mix presentation with ImageKit URL construction | `components/media/*` can consume the lib builder; do not duplicate transforms |
| Date formatting | Many local `formatDate` functions and inline `toLocaleDateString` calls | Extend `lib/utils.ts` or add `lib/format.ts` with named date formats |
| Price formatting | Already centralized as `formatPrice` | Keep in `lib/utils.ts`; replace local equivalents rather than creating another helper |
| Cache invalidation | Repeated route strings across actions, with incomplete storefront invalidation | `lib/cache/revalidate.ts` and `lib/cache/tags.ts`: feature-level invalidators and stable cache-tag names |
| Error handling | Repeated `try/catch` return shapes and inconsistent logging | Shared result helpers only; retain feature-specific error messages in each action |

## Functions that should remain feature-local

- Route queries such as admin order, customer, catalogue, and account data loaders.
- Checkout/cart inventory and pricing rules.
- Product review aggregation and order-status transition rules, unless a second route must invoke the exact same domain operation.
- Form-to-action adapters and client UI state.
- Route-specific `revalidatePath` calls after they are composed through a small feature invalidator.

## Route architecture flaws

### 1. Fixed sidebars incorrectly use parallel-route slots

Both `app/admin/@sidebar/default.tsx` and `app/account/@sidebar/default.tsx` are fixed sidebars rendered on every route beneath their respective layouts. They do not have independently navigable subpages, conditional route variants, or independent loading/error boundaries.

Parallel routes are intended for independently rendered route slots. They also require fallback handling on hard navigation. Here, they add an extra layout prop and a `default.tsx` fallback without providing a route-level capability.

Recommended structure:

```text
app/admin/
  _components/admin-sidebar.tsx
  layout.tsx

app/account/
  _components/account-sidebar.tsx
  layout.tsx
```

The layouts should render their sidebars directly. For account, fetch the session once in the layout and pass the user to the sidebar. This also removes the duplicate session lookup in `@sidebar/default.tsx`.

Do not use `@sidebar` unless the sidebar gains independent routing, role-conditional slot content, or separate streaming/error behavior.

### 2. Authentication helpers are scattered

`lib/actions.ts` exposes only a cached `getServerSession`, while most pages and actions bypass it and call Better Auth directly. Admin also defines multiple local `requireAdmin` functions.

Use one server-only auth module:

```text
lib/auth/server.ts
  getServerSession()
  requireUser()
  requireAdmin()
```

`requireAdmin` must be used by every server action as well as the admin layout. The layout provides navigation protection; the action helper provides mutation protection.

### 3. Role values have no canonical source

The codebase mixes `customer`, `user`, and `admin`. Better Auth configuration, the database default, dashboard queries, and client admin APIs must all share a single role definition.

Define role constants/types in `lib/auth/roles.ts`, configure Better Auth from those values where supported, and update database defaults/migrations together.

### 4. Server-action placement is inconsistent

Admin uses route-local `_actions` folders, account uses route-local `actions.ts`, cart uses `cart/actions.ts`, while product actions sit inside a component directory.

Recommended convention:

```text
app/<route>/_actions/*.ts     # route-specific server actions
lib/<domain>/*.ts             # genuinely shared, server-only domain primitives
```

Move server actions out of `_components`; components should import actions, not own them. Do not move all actions to a global `lib/actions` file.

### 5. Data access is split between incompatible locations

The project uses `database/data/*`, `app/<route>/_lib/data.ts`, and stale imports from the removed `@/lib/db/schema` path.

Recommended convention:

- `database/schemas/*`: Drizzle tables and relations only.
- `database/queries/*`: cross-route reusable reads.
- `app/<route>/_lib/data.ts`: route-specific read composition.
- Never import from the removed `lib/db/schema` path.

### 6. Validation is a monolithic, drifting contract

`lib/validations.ts` is shared across unrelated features, while route forms/actions sometimes use incompatible field names. This caused the account address contract to break.

Split by domain and derive persistence rules from Drizzle:

```text
lib/validations/common.ts
lib/validations/address.ts
lib/validations/product.ts
lib/validations/checkout.ts
```

Use `drizzle-zod` for table-derived input, then extend only for transport/UI rules.

### 7. ImageKit has three URL-generation paths

- `lib/imagekit-client.ts` uses the official client builder.
- `components/ui/image.tsx` independently uses the official client builder.
- Several routes manually concatenate `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT`.

Keep transformations and URL assembly in `lib/imagekit-client.ts`. Components should receive either a prepared URL or call the shared function; no component or page should concatenate ImageKit URLs directly.

### 8. Cache invalidation is unstructured

Actions hard-code paths, frequently invalidate only their own admin/account page, and sometimes target a generic path that does not identify the affected dynamic product page.

Define cache tags by domain (`product:<id>`, `product:<slug>`, `shop`, `home`, `cart:<userId>`) and feature-level invalidators. Prefer tags for shared product data and paths for route-local UI.

### 9. Formatting logic is repeatedly reimplemented

`formatPrice` is centralized, but dates are formatted in many local functions and inline expressions. This produces inconsistent locale, format, and future time-zone behavior.

Centralize named display formats; keep raw dates in data layers and format only in view components.

## Recommended implementation order

1. Establish canonical auth roles and server auth helpers.
2. Replace `@sidebar` slots with direct layout components.
3. Add common UUID validation/action-result primitives.
4. Consolidate ImageKit URL and cache-invalidation helpers.
5. Split validations and adopt Drizzle-Zod contracts.
6. Standardize route-local action/data folder conventions as each module is repaired.
