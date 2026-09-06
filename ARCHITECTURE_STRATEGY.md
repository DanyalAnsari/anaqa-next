# AnÄqa Architecture Strategy Guide

> A principal-engineer-level playbook for your Next.js 16 + Drizzle + Better Auth e-commerce codebase.
> Read top-to-bottom for the "why", or jump to a section for the "how".

---

## Table of Contents

1. [Your Stack at a Glance](#1-your-stack-at-a-glance)
2. [Folder Convention — The Golden Rule](#2-folder-convention--the-golden-rule)
3. [Database & Drizzle Patterns](#3-database--drizzle-patterns)
4. [Data Fetching / Querying](#4-data-fetching--querying)
5. [Server Actions](#5-server-actions)
6. [Rendering Strategy](#6-rendering-strategy)
7. [Caching & Revalidation](#7-caching--revalidation)
8. [Auth Conventions](#8-auth-conventions)
9. [Validation Strategy](#9-validation-strategy)
10. [Client State (Zustand)](#10-client-state-zustand)
11. [Error Handling](#11-error-handling)
12. [What to Fix First](#12-what-to-fix-first)

---

## 1. Your Stack at a Glance

| Layer | Technology | Role |
| --- | --- | --- |
| Framework | **Next.js 16** (App Router) | Routing, SSR, RSC, Server Actions |
| ORM | **Drizzle ORM 0.45** | Type-safe SQL builder + relational queries |
| Database | **PostgreSQL** (Neon serverless) | Persistent storage |
| Auth | **Better Auth 1.6** | Sessions, roles, OTP, admin plugin |
| Validation | **Zod 4** + **drizzle-zod** | Input parsing, schema derivation |
| Client State | **Zustand 5** | Cart drawer, optimistic UI |
| Styling | **Tailwind CSS 4** + shadcn/ui | Design system |
| Media | **ImageKit** | CDN image storage + transforms |
| Email | **Resend** + **React Email** | Transactional email |
| Payments | **Stripe** | Checkout, subscriptions |

---

## 2. Folder Convention — The Golden Rule

> **"Feature code lives beside its route. Only truly cross-feature primitives go into `lib/` or `database/`."**

### Target Structure

```
app/
  (store)/                     ← Route group: public storefront
    _components/               ← Store-shared UI (e.g., ProductCard)
    products/[slug]/
      _components/             ← Product detail UI
      _lib/data.ts             ← Product detail queries
      _actions/                ← Product-specific mutations (wishlist, review)
      page.tsx
      not-found.tsx
    cart/
      _components/
      _lib/types.ts
      _actions/cart.ts         ← Cart mutations
      page.tsx
    shop/
      _lib/data.ts             ← Shop listing queries
      page.tsx
    layout.tsx
    loading.tsx
    error.tsx

  account/
    _components/               ← Account-shared UI (sidebar, etc.)
    _lib/data.ts               ← Account queries (orders, reviews, etc.)
    addresses/
      _actions/addresses.ts
      page.tsx
    orders/
      page.tsx
    layout.tsx                  ← Auth redirect lives HERE
    loading.tsx
    error.tsx

  admin/
    _components/
    _lib/data.ts               ← Dashboard queries
    products/
      _actions/products.ts     ← Product CRUD mutations
      _lib/data.ts             ← Product listing queries
      page.tsx
    layout.tsx                  ← Admin auth gate HERE
    loading.tsx
    error.tsx

database/
  schemas/                     ← Drizzle tables + relations ONLY
  index.ts                     ← DB connection + schema export
  queries/                     ← Cross-route reusable reads (if genuinely shared)

lib/
  auth/
    server.ts                  ← getServerSession, requireUser, requireAdmin
    client.ts                  ← Better Auth client
    roles.ts                   ← Canonical role types/constants
  validations/
    common.ts                  ← uuidSchema, emailSchema, etc.
    address.ts                 ← Address-specific schemas (drizzle-zod derived)
    product.ts                 ← Product-specific schemas
  cache/
    tags.ts                    ← Stable cache tag names
    revalidate.ts              ← Feature-level invalidators
  errors.ts                   ← AppError class hierarchy
  utils.ts                    ← formatPrice, formatDate, cn()
  imagekit-client.ts           ← Single ImageKit URL builder

stores/
  cartStore.ts                 ← Zustand cart store (client-only)

components/
  ui/                          ← shadcn/ui primitives
  shared/                      ← Cross-module shared components
  layout/                      ← Header, footer, sidebar skeletons
```

### Key Rules

| Rule | Why |
| --- | --- |
| **`_components/`** contains UI, never `"use server"` code | Components *import* actions, they don't *own* them |
| **`_actions/`** contains server actions | Clear `"use server"` boundary |
| **`_lib/`** contains route-local data queries & types | Queries live near the page that uses them |
| **`database/schemas/`** is table definitions only | No business logic, no queries |
| **`database/queries/`** is for *genuinely shared* reads | If only 1 route uses a query, it stays in `_lib/data.ts` |
| **`lib/`** is for cross-cutting primitives | Auth, validation schemas, error classes, formatting |

---

## 3. Database & Drizzle Patterns

### 3.1. Schema Design (What You Have — Keep It)

Your schema helpers ([_helpers.ts](file:///c:/Users/Danyal%20Ansari/Projects/anaqa-next/database/schemas/_helpers.ts)) are solid:

```ts
// ✅ Your existing pattern — this is correct
export const primaryId = {
  id: uuid("id").primaryKey().defaultRandom(), // ← Postgres generates UUID
};

export const timestamps = {
  createdAt: timestamp("created_at", tsOpts).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", tsOpts)
    .notNull()
    .defaultNow()
    .$onUpdateFn(() => new Date()),
};
```

> [!CAUTION]
> **Never use `nanoid()` for UUID columns.** Multiple admin actions currently do this and will fail at runtime. Let Postgres generate IDs via `.defaultRandom()`, or omit `id` from insert values entirely.

### 3.2. Two Query APIs — When to Use Which

Drizzle gives you **two** APIs. Use the right one for the job:

#### Relational Queries (`db.query.*`) — Use for **reads with relations**

```ts
// ✅ GOOD: Fetching a product with images and variants
const product = await db.query.product.findFirst({
  columns: { id: true, name: true, slug: true, price: true },
  where: and(eq(schema.product.slug, slug), eq(schema.product.isActive, true)),
  with: {
    images: {
      columns: { filePath: true, altText: true },
      orderBy: asc(schema.productImage.position),
    },
    variants: {
      columns: { id: true, size: true, stock: true, sku: true },
    },
    category: {
      columns: { name: true, slug: true },
    },
  },
});
```

**When to use:** Listing pages, detail pages, any read that needs related data. This uses the relations you've already defined in [relations.ts](file:///c:/Users/Danyal%20Ansari/Projects/anaqa-next/database/schemas/relations.ts).

#### SQL-style Select Builder (`db.select()`) — Use for **aggregates, joins, and mutations**

```ts
// ✅ GOOD: Dashboard aggregate
const [result] = await db
  .select({ total: sql<number>`COALESCE(SUM(${shopOrder.total}), 0)` })
  .from(shopOrder)
  .where(eq(shopOrder.paymentStatus, "paid"));

// ✅ GOOD: Cart add with a join to check stock
const [variant] = await db
  .select({ price: product.price, stock: productVariant.stock })
  .from(productVariant)
  .innerJoin(product, eq(productVariant.productId, product.id))
  .where(
    and(
      eq(productVariant.productId, productId),
      eq(productVariant.size, size),
      eq(product.isActive, true),
    ),
  )
  .limit(1);
```

**When to use:** Aggregations (SUM, COUNT, AVG), complex joins without pre-defined relations, sub-selects, and mutations (`insert`, `update`, `delete`).

### 3.3. Fixing the N+1 Problem

> [!WARNING]
> Your [admin data.ts](file:///c:/Users/Danyal%20Ansari/Projects/anaqa-next/app/admin/_lib/data.ts) `getRecentOrders` runs 2 extra queries per order. This is the N+1 problem.

```ts
// ❌ BAD: N+1 — runs 20 extra queries for 10 orders
const ordersWithDetails = await Promise.all(
  orders.map(async (order) => {
    const [itemCount] = await db.select({ count: count() }).from(orderItem)...
    const [customer] = await db.select({ email: user.email }).from(user)...
    ...
  }),
);

// ✅ GOOD: Join everything in one query
const orders = await db
  .select({
    id: shopOrder.id,
    orderNumber: shopOrder.orderNumber,
    customerName: shopOrder.shippingFullName,
    customerEmail: user.email,
    status: shopOrder.status,
    paymentStatus: shopOrder.paymentStatus,
    total: shopOrder.total,
    createdAt: shopOrder.createdAt,
    itemsCount: sql<number>`(
      SELECT COUNT(*) FROM order_item
      WHERE order_item.order_id = ${shopOrder.id}
    )`,
  })
  .from(shopOrder)
  .innerJoin(user, eq(user.id, shopOrder.userId))
  .orderBy(desc(shopOrder.createdAt))
  .limit(limit);
```

Or use the **relational API** with `extras`:

```ts
const orders = await db.query.shopOrder.findMany({
  columns: { id: true, orderNumber: true, status: true, total: true, createdAt: true },
  with: {
    user: { columns: { email: true, name: true } },
    items: { columns: { id: true } }, // just to count
  },
  orderBy: desc(shopOrder.createdAt),
  limit: 10,
});
// Then: order.items.length gives you the count
```

### 3.4. Mutation Pattern

```ts
// ✅ Standard insert — let Postgres handle the ID
const [newCategory] = await db
  .insert(category)
  .values({
    name: data.name,
    slug: slugify(data.name),
    description: data.description,
    parentCategoryId: data.parentId ?? null,
    // NO .id field — Postgres generates it via defaultRandom()
  })
  .returning({ id: category.id });

// ✅ Standard update
await db
  .update(category)
  .set({ name: data.name, slug: slugify(data.name) })
  .where(eq(category.id, categoryId));

// ✅ Atomic ownership delete — include BOTH id and userId
await db
  .delete(waitlist)
  .where(and(eq(waitlist.id, waitlistId), eq(waitlist.userId, userId)));
```

---

## 4. Data Fetching / Querying

### Decision Tree

```mermaid
flowchart TD
    A["Does the page need dynamic user data?"] -->|No| B["SSG / Static\n(no 'use server', just async RSC)"]
    A -->|Yes| C["Is the data per-user/sensitive?"]
    C -->|Yes| D["Dynamic RSC\nfetch in Server Component"]
    C -->|No| E["SSG + revalidate tag/path"]
    D --> F["Use getServerSession()\nquery with userId"]
    B --> G["Wrap in Suspense\nfor streaming"]
    E --> G
    F --> G
```

### 4.1. Static/Public Data (Storefront)

These pages are the same for all visitors. Fetch in **async Server Components** and wrap in `<Suspense>`:

```tsx
// app/(store)/page.tsx — Your homepage pattern is CORRECT
export default function HomePage() {
  return (
    <>
      <HeroSection />  {/* Static JSX, no fetch */}

      <Suspense fallback={<ProductGridSkeleton count={8} />}>
        <FeaturedProducts />  {/* Async RSC — fetches in parallel */}
      </Suspense>

      <Suspense fallback={<CollectionGridSkeleton />}>
        <FeaturedCollections />
      </Suspense>
    </>
  );
}

// _components/featured-products.tsx — An async server component
async function FeaturedProducts() {
  const products = await db.query.product.findMany({
    where: and(eq(product.isActive, true), eq(product.isFeatured, true)),
    with: { images: { where: eq(productImage.position, 0) } },
    orderBy: desc(product.soldCount),
    limit: 8,
  });

  return <ProductGrid products={products} />;
}
```

> [!TIP]
> **Your [FeaturedProducts](file:///c:/Users/Danyal%20Ansari/Projects/anaqa-next/app/(store)/_components/featured-products.tsx) component already follows this pattern well.** The `Suspense` wrapping in [page.tsx](file:///c:/Users/Danyal%20Ansari/Projects/anaqa-next/app/(store)/page.tsx) with skeleton fallbacks is excellent.

### 4.2. Dynamic/Per-User Data (Account, Admin)

```tsx
// app/account/orders/page.tsx
import { requireUser } from "@/lib/auth/server";

export default async function OrdersPage() {
  const user = await requireUser(); // Throws redirect if not authenticated

  const orders = await db.query.shopOrder.findMany({
    where: eq(shopOrder.userId, user.id),
    with: {
      items: {
        with: { product: { columns: { name: true, slug: true } } },
      },
    },
    orderBy: desc(shopOrder.createdAt),
  });

  return <OrderList orders={orders} />;
}
```

### 4.3. Promise Passing Pattern

Your product detail page already uses this advanced pattern — keep it:

```tsx
// app/(store)/products/[slug]/page.tsx
export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const productPromise = getProductBySlug(slug);  // Start fetch immediately

  return (
    <>
      {/* Pass the promise down — child components await it */}
      <ProductMainSection productPromise={productPromise} />
      <Suspense fallback={null}>
        <ProductReviewsSection productPromise={productPromise} />
      </Suspense>
    </>
  );
}
```

This lets multiple components share one database query while streaming independently.

### 4.4. Where to Put Queries

| Query scope | Location | Example |
| --- | --- | --- |
| Used by 1 page only | `app/<route>/_lib/data.ts` | Admin category listing |
| Used by 2+ routes | `database/queries/<domain>.ts` | `getProductBySlug` (used by storefront + admin) |
| Dashboard aggregates | `app/admin/_lib/data.ts` | Revenue stats (admin only) |

```ts
// database/queries/products.ts — shared across storefront + admin
import "server-only";
import { db } from "@/database";
import { product, productImage } from "@/database/schemas";

export async function getProductBySlug(slug: string) {
  return db.query.product.findFirst({
    where: and(eq(product.slug, slug), eq(product.isActive, true)),
    with: {
      images: { orderBy: asc(productImage.position) },
      variants: true,
      category: { columns: { name: true, slug: true } },
      reviews: {
        where: eq(review.isApproved, true),
        limit: 10,
        orderBy: desc(review.createdAt),
      },
    },
  });
}
```

> [!IMPORTANT]
> Always add `import "server-only"` at the top of data files. This prevents accidental client-side imports which would leak your database connection.

---

## 5. Server Actions

### 5.1. The Canonical Pattern

Every server action in your project should follow this template:

```ts
// app/(store)/cart/_actions/cart.ts
"use server";

import { z } from "zod";
import { createInsertSchema } from "drizzle-zod";
import { revalidatePath } from "next/cache";
import { db } from "@/database";
import { cart, cartItem, product, productVariant } from "@/database/schemas";
import { requireUser } from "@/lib/auth/server";
import { uuidSchema } from "@/lib/validations/common";

// ─── 1. Define the result type ───────────────────────────────────────────────
type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

// ─── 2. Derive validation from Drizzle schema ───────────────────────────────
const addToCartInput = createInsertSchema(cartItem, {
  quantity: z.number().int().min(1),
}).pick({ productId: true, size: true, quantity: true });

// ─── 3. The action itself ────────────────────────────────────────────────────
export async function addToCart(
  productId: string,
  size: string,
  quantity: number,
): Promise<ActionResult<{ itemId: string }>> {
  // Step 1: Validate inputs
  const parsed = addToCartInput.safeParse({ productId, size, quantity });
  if (!parsed.success) {
    return { success: false, error: "Invalid cart item data" };
  }

  // Step 2: Authenticate
  const user = await requireUser(); // throws redirect if no session

  // Step 3: Authorize + business logic
  try {
    const [variant] = await db
      .select({ price: product.price, stock: productVariant.stock })
      .from(productVariant)
      .innerJoin(product, eq(productVariant.productId, product.id))
      .where(
        and(
          eq(productVariant.productId, parsed.data.productId),
          eq(productVariant.size, parsed.data.size),
          eq(product.isActive, true),
        ),
      )
      .limit(1);

    if (!variant) return { success: false, error: "Product is unavailable" };

    // Step 4: Mutate
    const [newItem] = await db
      .insert(cartItem)
      .values({ /* ... */ })
      .returning({ id: cartItem.id });

    // Step 5: Revalidate
    revalidatePath("/cart");

    // Step 6: Return typed result
    return { success: true, data: { itemId: newItem.id } };
  } catch (error) {
    console.error("Add to cart error:", error);
    return { success: false, error: "Failed to add item to cart" };
  }
}
```

### 5.2. Action Checklist (Print This)

Every server action **must**:

- [ ] Start with `"use server"` directive
- [ ] Validate ALL inputs with Zod (especially UUIDs from clients)
- [ ] Authenticate via `requireUser()` or `requireAdmin()`
- [ ] Use atomic ownership checks (e.g., `WHERE id = $1 AND user_id = $2`)
- [ ] Never use `nanoid()` for UUID columns — omit `id` from inserts
- [ ] Return a typed `ActionResult<T>` — never throw
- [ ] Call `revalidatePath` or `revalidateTag` to invalidate affected routes
- [ ] Log errors server-side, return safe messages to client

### 5.3. Where Actions Live

```
# Route-specific actions (most actions)
app/(store)/cart/_actions/cart.ts
app/account/addresses/_actions/addresses.ts
app/admin/products/_actions/products.ts

# NOT in _components/ — components IMPORT actions, never OWN them
# NOT in a global lib/actions/ — that becomes an unrelated dumping ground
```

### 5.4. Calling Actions from Client Components

```tsx
"use client";

import { addToCart } from "../_actions/cart";
import { toast } from "sonner";
import { useTransition } from "react";

function AddToCartButton({ productId, size }: Props) {
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const result = await addToCart(productId, size, 1);
      if (result.success) {
        toast.success("Added to cart!");
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <Button onClick={handleClick} disabled={isPending}>
      {isPending ? "Adding..." : "Add to Cart"}
    </Button>
  );
}
```

### 5.5. Calling Actions from Forms (Progressive Enhancement)

```tsx
"use client";

import { useActionState } from "react";
import { createAddress } from "../_actions/addresses";

function AddressForm() {
  const [state, formAction, isPending] = useActionState(createAddress, null);

  return (
    <form action={formAction}>
      <input name="fullName" required />
      <input name="line1" required />
      {state?.error && <p className="text-destructive">{state.error}</p>}
      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving..." : "Save Address"}
      </Button>
    </form>
  );
}
```

---

## 6. Rendering Strategy

### 6.1. The Rendering Decision Matrix

| Page | Rendering | Why |
| --- | --- | --- |
| **Homepage** | Static RSC + Suspense streaming | Same for all visitors, SEO critical |
| **Shop / Category listing** | Static RSC + `revalidateTag` | Product catalog changes infrequently |
| **Product detail** `/products/[slug]` | Dynamic RSC (can be ISR) | SEO critical, reviews change |
| **Cart** | Dynamic RSC + Client (Zustand) | Per-user, needs optimistic updates |
| **Checkout** | Dynamic RSC | Per-user, payment-sensitive |
| **Account/**** | Dynamic RSC | Per-user, behind auth |
| **Admin/**** | Dynamic RSC | Per-admin, behind auth |
| **Auth pages** | Static RSC + Client forms | Forms are interactive, shell is static |

### 6.2. Server vs Client Component Rules

```
Server Component (default)          Client Component ('use client')
─────────────────────────           ─────────────────────────────
✅ Data fetching                    ✅ Event handlers (onClick, onSubmit)
✅ Direct DB access                 ✅ useState, useEffect, useRef
✅ Reading env vars                 ✅ Browser APIs (localStorage, etc.)
✅ Large dependencies               ✅ Controlled form inputs
✅ Rendering HTML                   ✅ Optimistic UI (Zustand store)
✅ Sensitive logic                  ✅ Animations (client-driven)
❌ No hooks, no interactivity       ❌ No direct DB access
❌ No onClick, onChange              ❌ No reading secrets
```

### 6.3. The Component Boundary Pattern

Push `"use client"` as **deep** as possible:

```tsx
// ✅ GOOD: Server Component fetches, Client Component handles interaction
// page.tsx (Server)
export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <>
      {/* Server-rendered — SEO, fast */}
      <ProductGallery images={product.images} />
      <ProductInfo product={product} />

      {/* Client boundary — only where interactivity is needed */}
      <AddToCartForm product={product} />
    </>
  );
}

// ❌ BAD: Making the whole page a client component
"use client";
export default function ProductPage() { /* now nothing is server-rendered */ }
```

### 6.4. Loading States — The `loading.tsx` + `Suspense` System

```
Route-level loading:  app/(store)/loading.tsx     ← Full page skeleton
                      app/account/loading.tsx     ← Full account skeleton
                      app/admin/loading.tsx       ← Full admin skeleton

Section-level:        <Suspense fallback={<ProductGridSkeleton />}>
                        <FeaturedProducts />      ← Streams when ready
                      </Suspense>
```

> [!IMPORTANT]
> Your `app/account/` is **missing** `loading.tsx` and `error.tsx`. Add them.

---

## 7. Caching & Revalidation

### 7.1. Cache Tag System

Define stable tag names so every action invalidates the right pages:

```ts
// lib/cache/tags.ts
export const CacheTags = {
  // Product-level
  product: (idOrSlug: string) => `product:${idOrSlug}`,
  productList: "product-list",
  featuredProducts: "featured-products",

  // Category / Collection
  categories: "categories",
  collections: "collections",

  // Home page sections
  home: "home",

  // User-specific (use with care)
  cart: (userId: string) => `cart:${userId}`,
  orders: (userId: string) => `orders:${userId}`,
} as const;
```

### 7.2. Revalidation Helpers

```ts
// lib/cache/revalidate.ts
import { revalidateTag, revalidatePath } from "next/cache";
import { CacheTags } from "./tags";

export function revalidateProduct(slug: string) {
  revalidateTag(CacheTags.product(slug));
  revalidateTag(CacheTags.productList);
  revalidateTag(CacheTags.featuredProducts);
  revalidatePath(`/products/${slug}`);
}

export function revalidateStorefront() {
  revalidateTag(CacheTags.home);
  revalidateTag(CacheTags.productList);
  revalidateTag(CacheTags.featuredProducts);
  revalidateTag(CacheTags.categories);
  revalidateTag(CacheTags.collections);
}

export function revalidateAdminProduct() {
  revalidatePath("/admin/products", "page");
}
```

### 7.3. Where to Use `fetch` vs Direct DB

| Data source | Mechanism | Cache behavior |
| --- | --- | --- |
| **Your own DB** (Drizzle) | Direct `db.query.*` or `db.select()` | Use `unstable_cache` or cache tags |
| **External API** | `fetch()` | Use `next: { tags: [...] }` or `revalidate` |
| **Auth session** | `getServerSession()` | Already wrapped in `React.cache()` |

For Drizzle queries that need caching:

```ts
import { unstable_cache } from "next/cache";

export const getFeaturedProducts = unstable_cache(
  async () => {
    return db.query.product.findMany({
      where: and(eq(product.isActive, true), eq(product.isFeatured, true)),
      with: { images: { where: eq(productImage.position, 0) } },
      orderBy: desc(product.soldCount),
      limit: 8,
    });
  },
  ["featured-products"],           // Cache key
  { tags: ["featured-products"], revalidate: 3600 }, // 1 hour + tag invalidation
);
```

### 7.4. Revalidation Rules

| When | What to revalidate |
| --- | --- |
| Admin creates/edits product | `revalidateProduct(slug)` + `revalidateAdminProduct()` |
| Admin edits category/collection | `revalidateStorefront()` + admin path |
| User adds review | `revalidateTag(CacheTags.product(slug))` |
| User modifies cart | `revalidatePath("/cart")` |
| Admin updates order status | `revalidateTag(CacheTags.orders(userId))` |

> [!WARNING]
> **Current bug:** Admin product mutations only revalidate `/admin/products` but not the storefront product page. Customers see stale data.

---

## 8. Auth Conventions

### 8.1. Centralize Auth Helpers

Replace scattered `auth.api.getSession()` calls with three canonical helpers:

```ts
// lib/auth/server.ts
import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// Cached session — deduplicated across a single request
export const getServerSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

// For pages/actions that require a logged-in user
export async function requireUser() {
  const session = await getServerSession();
  if (!session?.user) redirect("/auth/login");
  return session.user;
}

// For admin pages/actions
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/");
  return user;
}
```

### 8.2. Usage

```ts
// In a layout (navigation protection):
// app/account/layout.tsx
const user = await requireUser(); // redirects if not logged in

// In a server action (mutation protection):
export async function deleteAddress(addressId: string) {
  const user = await requireUser(); // redirects if not logged in
  // ... ownership check + delete
}

// In an admin action:
export async function deleteProduct(productId: string) {
  await requireAdmin(); // redirects if not admin
  // ... delete
}
```

### 8.3. Role Contract

```ts
// lib/auth/roles.ts
export const ROLES = {
  ADMIN: "admin",
  CUSTOMER: "customer",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export function isAdmin(role: string | undefined): boolean {
  return role === ROLES.ADMIN;
}
```

> [!CAUTION]
> Your codebase currently mixes `"customer"` and `"user"` as role values. Pick one (`"customer"` matches your Better Auth config) and use it everywhere.

---

## 9. Validation Strategy

### 9.1. Derive from Drizzle — Extend for UI

```ts
// lib/validations/address.ts
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { address } from "@/database/schemas";

// Base: auto-generated from your Drizzle table definition
const baseAddressSchema = createInsertSchema(address);

// Extended: add UI-specific rules
export const addressFormSchema = baseAddressSchema
  .pick({
    fullName: true,
    phone: true,
    line1: true,
    line2: true,
    city: true,
    state: true,
    postalCode: true,
    country: true,
    isDefault: true,
  })
  .extend({
    fullName: z.string().min(2, "Full name is required").max(100),
    phone: z.string().regex(/^[\d\s\-+()]+$/, "Invalid phone number"),
  });

export type AddressFormInput = z.infer<typeof addressFormSchema>;
```

### 9.2. Common Validators

```ts
// lib/validations/common.ts
import { z } from "zod";

export const uuidSchema = z.uuid("Invalid ID format");

export function parseActionId(id: unknown): string {
  return uuidSchema.parse(id);
}
```

### 9.3. Split Your Monolith

Your current [lib/validations.ts](file:///c:/Users/Danyal%20Ansari/Projects/anaqa-next/lib/validations.ts) (299 lines) should split into:

```
lib/validations/
  common.ts       ← emailSchema, passwordSchema, phoneSchema, uuidSchema
  auth.ts         ← loginSchema, registerSchema, resetPasswordSchema, otpSchema
  address.ts      ← addressFormSchema (drizzle-zod derived)
  product.ts      ← createProductSchema (drizzle-zod derived)
  cart.ts          ← addToCartSchema (drizzle-zod derived)
  checkout.ts     ← checkoutSchema
```

---

## 10. Client State (Zustand)

Your cart store pattern is **well done**. Keep using it for:

| Use Case | Solution |
| --- | --- |
| Cart drawer open/close | Zustand store |
| Optimistic cart updates | Zustand store + server action rollback |
| Form state in multi-step wizards | `useState` or `useReducer` (local) |
| Search filters/sort | URL search params (`useSearchParams`) |
| Auth state in client components | Better Auth client (`useSession`) |
| **NOT** for server data | Fetch in Server Components, not Zustand |

> [!TIP]
> **Golden rule:** If data comes from the server and doesn't need instant local mutations, fetch it in a Server Component. Zustand is for *interactive client-side state* that needs optimistic updates.

---

## 11. Error Handling

### 11.1. Route Boundaries

Every route group needs:

```
app/(store)/error.tsx     ← ✅ You have this
app/(store)/loading.tsx   ← ✅ You have this
app/account/error.tsx     ← ❌ MISSING
app/account/loading.tsx   ← ❌ MISSING
app/admin/error.tsx       ← ❌ MISSING
app/admin/loading.tsx     ← ✅ You have this
```

```tsx
// app/account/error.tsx
"use client";

export default function AccountError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <h2 className="text-xl font-semibold">Something went wrong</h2>
      <p className="text-muted-foreground mt-2">
        We couldn't load your account data.
      </p>
      <Button onClick={reset} className="mt-4">Try again</Button>
    </div>
  );
}
```

### 11.2. Server Action Errors

```ts
// Actions NEVER throw — they return ActionResult
type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

// Client components handle the result
const result = await createAddress(formData);
if (!result.success) {
  toast.error(result.error);
}
```

---

## 12. What to Fix First

> Priority order based on your audit findings + architectural impact:

### Phase 1: Foundation (Do First)

| # | Task | Why |
| --- | --- | --- |
| 1 | Create `lib/auth/server.ts` with `getServerSession`, `requireUser`, `requireAdmin` | Eliminates 10+ scattered auth calls |
| 2 | Create `lib/auth/roles.ts` — settle on `"customer"` | Fixes role mismatch bug |
| 3 | Create `lib/validations/common.ts` with `uuidSchema` | Prevents Postgres UUID syntax errors |
| 4 | Remove all `nanoid()` calls from insert actions | **Runtime crash blocker** |
| 5 | Add `error.tsx` + `loading.tsx` to `/account` | No recovery UI currently |

### Phase 2: Conventions (Do Second)

| # | Task | Why |
| --- | --- | --- |
| 6 | Move `@sidebar` parallel routes to `_components/` | Unnecessary complexity |
| 7 | Add account layout auth redirect | Currently renders empty shell |
| 8 | Split `lib/validations.ts` into per-domain files | Prevents contract drift |
| 9 | Create `lib/cache/tags.ts` + `revalidate.ts` | Storefront caching is broken |
| 10 | Standardize `_actions/` folder for all routes | Currently inconsistent |

### Phase 3: Performance (Do Third)

| # | Task | Why |
| --- | --- | --- |
| 11 | Fix N+1 queries in admin data loaders | Scales linearly with data |
| 12 | Scope account image/order queries to user's records | Currently fetches all rows |
| 13 | Add `unstable_cache` to storefront data queries | Reduces DB load |
| 14 | Fix admin mutations to revalidate storefront paths | Stale public pages |

### Phase 4: Cleanup

| # | Task | Why |
| --- | --- | --- |
| 15 | Remove dead code (unused imports, queries) | 27 typecheck errors |
| 16 | Consolidate ImageKit URL generation | 3 separate implementations |
| 17 | Fix ESLint config (circular plugin reference) | Lint is non-functional |
| 18 | Make ownership checks atomic in delete actions | Security gap |

---

> [!NOTE]
> This guide is based on a thorough audit of your current codebase. The patterns described here align with what Next.js 16, Drizzle 0.45, and Better Auth 1.6 recommend. When in doubt, refer back to the decision trees and checklists above.
