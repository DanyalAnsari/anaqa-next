# Anāqa (Anāqa Next)

> *"Elegance in Every Stitch"* — Heirloom-grade contemporary modest wear e-commerce platform.

Anāqa is an editorial luxury modest fashion storefront and management platform built on Next.js 16, React 19, Tailwind CSS v4, Drizzle ORM, and Better Auth.

---

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org) (App Router, Turbopack)
- **Language & Runtime**: [React 19](https://react.dev), [TypeScript 5](https://www.typescriptlang.org)
- **Database & ORM**: PostgreSQL via [Drizzle ORM](https://orm.drizzle.team)
- **Authentication**: [Better Auth](https://www.better-auth.com) (Role-based: customer & admin, session management, email verification)
- **Styling & UI**: [Tailwind CSS v4](https://tailwindcss.com), Radix UI primitives, Lucide Icons, GSAP & React Bits animations
- **Validation**: [Zod v4](https://zod.dev) & `drizzle-zod`
- **Client State**: [Zustand 5](https://github.com/pmndrs/zustand)
- **Transactional Emails**: [Resend](https://resend.com) with [React Email](https://react.email)
- **Testing**: [Vitest](https://vitest.dev) + React Testing Library (450+ unit/integration tests)
- **Package Manager**: `pnpm` (strictly enforced)

---

## Architecture & Code Standards

- **Server-First App Router**: Server Components by default; Client Components used only when interactivity or browser hooks are required.
- **Route-Colocated Modules**: Feature-specific actions, data access layers (DAL), DTO mappers, and UI components live beside their route segments:
  - `app/(store)/` — Public customer storefront (Home, Catalog, Product Detail, Cart, Checkout, Collections, Lookbooks, Contact)
  - `app/account/` — Customer account portal (Profile, Order History, Addresses, Wishlist, Product Reviews, Waitlist)
  - `app/admin/` — Role-guarded administrative dashboard (Analytics, Inventory, Orders, Products, Categories, Collections, Coupons, Reviews, Customers, Waitlists)
- **Centralized Caching**: Centralized cache tags in `lib/cache/tags.ts` with on-demand tag invalidation in `lib/cache/revalidate.ts` targeting Next.js 16 `"max"` caching profile.
- **Mandatory Customer Accounts**: Checkout strictly requires authenticated accounts with session checks before completing transactions.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) >= 20.x
- [pnpm](https://pnpm.io) >= 9.x
- PostgreSQL instance (e.g. Neon, Supabase, or local Docker)

### Installation

1. Clone the repository and navigate to the project root:
   ```bash
   git clone https://github.com/your-org/anaqa-next.git
   cd anaqa-next
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Configure environment variables in `.env`:
   ```env
   DATABASE_URL="postgresql://user:password@host/anaqa_db?sslmode=require"
   BETTER_AUTH_SECRET="your_secret_key"
   BETTER_AUTH_URL="http://localhost:3000"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   RESEND_API_KEY="re_..." # Optional in dev, mailer falls back to console logging
   ```

4. Push the database schema and seed demo catalog:
   ```bash
   pnpm db:push
   pnpm db:seed
   ```

5. Start the development server:
   ```bash
   pnpm dev
   ```

   Visit [http://localhost:3000](http://localhost:3000) to view the storefront.

---

## Quality & Testing

```bash
# Run unit and integration tests (Vitest)
pnpm test

# Run tests in watch mode
pnpm test:watch

# TypeScript typechecking
pnpm typecheck

# Production build
pnpm build
```

---

## Documentation

- [`PROJECT.md`](./PROJECT.md) — Persistent roadmap, issue tracker, and completed architecture upgrades.
- [`PRODUCT.md`](./PRODUCT.md) — Product requirements, brand voice, luxury positioning, and design tokens.
- [`ARCHITECTURE_STRATEGY.md`](./ARCHITECTURE_STRATEGY.md) — In-depth architectural playbook and patterns.
- [`AGENTS.md`](./AGENTS.md) — AI agent conventions, coding standards, and documentation index.
