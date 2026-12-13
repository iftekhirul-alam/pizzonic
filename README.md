# Pizzonic — Artisanal Pizza Ordering & Multi-Vendor Platform (Frontend)

**Pizzonic** is the Next.js App Router frontend for a multi-vendor wood-fired pizza marketplace. Customers can discover approved pizzas by category, area, keyword, and price, place orders with real-time status tracking, or apply to become restaurant vendors. Vendors manage menus and kitchen order pipelines (with Free vs. Stripe-powered Premium plans), and Admins moderate users, menus, vendor applications, and subscription transactions.

This repository (`Pizzonic`) handles all **UI, routing, animations, charts, toast feedback, and SSR route protection**, working together with its companion backend repository **`pizzonic-server`**.

- **Live Frontend:** `https://pizzonic.vercel.app`
- **Companion Backend (`pizzonic-server`):** `https://pizzonic-server.vercel.app`

---

## How `Pizzonic` & `pizzonic-server` Work Together

```text
Browser (Customer / Vendor / Admin)
   │
   ├── UI Pages, Forms & Charts ──► Pizzonic (Next.js App Router · Port 3000)
   │                                  ├── SSR Guards (getServerSession, requireRole)
   │                                  └── Rewrites /api/* on Vercel via API_PROXY_TARGET
   │
   └── Auth, REST APIs & Uploads ─► pizzonic-server (Next.js API · Port 8000)
                                      ├── Better Auth (Cookies, Google OAuth, EdDSA JWT)
                                      ├── MongoDB Atlas (Mongoose + Better Auth collections)
                                      ├── Stripe Checkout + Verified Webhooks
                                      └── ImgBB Image Upload Proxy
```

- **Local development:** `Pizzonic` runs on `http://localhost:3000` and calls `pizzonic-server` directly on `http://localhost:8000`.
- **Production on Vercel:** `next.config.ts` rewrites `/api/:path*` from `https://pizzonic.vercel.app/api/*` to `API_PROXY_TARGET` (`https://pizzonic-server.vercel.app/api/*`). Keeping `/api/*` first-party ensures Better Auth session cookies work cleanly across browser components and Next.js Server Components (`SERVER_API_URL`) without cross-domain `.vercel.app` cookie blocks.

---

## Top 5 Core Functions

1. **Role-Based Authentication & Protected Dashboards**
   - Supports Email/Password Sign-Up and Sign-In plus Google OAuth via **Better Auth** (`better-auth/react` + `jwtClient`).
   - Sign-Up supports choosing **Customer** or **Vendor**, optional profile image URLs, and 6+ character mixed-case password validation (`lib/password.ts`).
   - Role-based login redirects (`dashboardPathFor`) and server-side guards (`requireRole`, `requireUser`) prevent Customers, Vendors, and Admins from accessing another role's dashboard even by manually editing URLs.

2. **Public Menu Discovery, Filtering & Price Sorting**
   - Public `/menu` catalog displaying only admin-approved, available items with equal-height responsive cards, loading/empty states, and category icons.
   - Supports searching by keyword, filtering by category and city/location, and sorting by name or price ascending/descending (`price_asc` / `price_desc`).
   - Clicking **View Details** while logged out redirects cleanly to `/sign-in?next=/menu/[slug]`.

3. **Customer Ordering & Duplicate Active Order Prevention**
   - Authenticated `/menu/[slug]` pages display multi-image galleries, vendor details, ingredients, and an order form supporting Stripe Checkout or Cash on delivery.
   - Automatically prevents Vendors from ordering their own items, blocks Admins from placing customer orders, and warns/prevents duplicate active orders (`pending`, `accepted`, `preparing`, `out_for_delivery`) for the same pizza and delivery date.

4. **Vendor Menu Management & Stripe Premium Subscriptions**
   - Vendors submit new menu items (uploaded via the server-side ImgBB proxy in `components/images/image-input.tsx`), manage availability, and process incoming kitchen orders (`Accept`, `Reject`, `Start preparing`, `Out for delivery`, `Mark delivered`).
   - Enforces the Free plan limit (3 non-rejected items) and connects **Upgrade to Premium** to Stripe Checkout (`mode: "subscription"`) with post-checkout verification.

5. **Interactive Dashboards, Analytics Charts & Notifications**
   - Customer (`/dashboard`), Vendor (`/vendor`), and Admin (`/admin`) portals built with a responsive sidebar layout (`DashboardShell`) and **Recharts** visualizations (`StatusDonutChart`, `ActivityBarChart`, `RevenueAreaChart`).
   - Consistent warm artisanal theme (Light & Dark mode via `next-themes`), `motion` (Framer Motion) homepage reveals, custom 404/error boundaries (`app/not-found.tsx`, `app/error.tsx`, `app/global-error.tsx`), and `sonner` toast notifications across all interactive flows.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & Language** | Next.js `16.4.6` (App Router, Turbopack), React `19.3.1`, TypeScript `5` |
| **Styling & UI Components** | Tailwind CSS `4`, ShadCN UI, `@base-ui/react` `^1.9.0`, `lucide-react`, `tw-animate-css` |
| **Animations & Theme** | `motion` `^12.43.0` (Framer Motion), `next-themes` `^0.4.6` |
| **Charts & Notifications** | `recharts` `^3.11.3`, `sonner` `^2.0.8` |
| **Authentication Client** | `better-auth` `^1.7.30` (`createAuthClient`, `jwtClient`) |
| **Tooling** | ESLint `10` (`eslint-config-next`), Prettier + `prettier-plugin-tailwindcss` |

---

## Pages & Route Structure

| Visibility | Routes | Purpose |
| :--- | :--- | :--- |
| **Public** | `/`, `/menu`, `/sign-in`, `/sign-up`, `/privacy`, `/terms` | Landing page (6 featured items, dynamic categories, Why Choose Us, How It Works), menu search/sort, authentication |
| **Private (Shared)** | `/menu/[slug]`, `/orders/[id]`, `/orders/checkout/success`, `/profile`, `/account` | Item details & ordering, order timeline, Stripe verification, profile/password/session settings |
| **Customer** | `/dashboard`, `/orders` | Customer analytics, order list, cancel pending orders, vendor application form |
| **Vendor** | `/vendor`, `/vendor/menu`, `/vendor/orders` | Vendor KPIs & revenue chart, menu CRUD + ImgBB uploads, order fulfillment, Stripe subscription |
| **Admin** | `/admin`, `/admin/users`, `/admin/menu`, `/admin/transactions` | Platform charts, user ban/unban & vendor approvals, menu moderation, read-only Stripe transaction ledger |

---

## Challenge Implementation Notes

### 1. Advanced Search & Price Sorting
- `/menu` reads URL query parameters (`search`, `category`, `location`, `sort`) and passes them through `getPizzas()` (`lib/api.ts`) to `GET /api/pizzas` on `pizzonic-server`.
- Sorting exposes `Name (A–Z)`, `Price: Low to High` (`sort=price_asc`), and `Price: High to Low` (`sort=price_desc`).

### 2. JWT & Role-Based Route Protection Flow
1. Browser clients exchange the active Better Auth session cookie at `/api/auth/token` via `getClientJwt()` (`lib/api-client.ts`) and keep the short-lived EdDSA JWT strictly in memory (never `localStorage`), automatically refreshing on `401`.
2. Next.js Server Components call `getServerSession()` (`lib/server-session.ts`) and `serverApiGet()` (`lib/server-api.ts`), forwarding cookies and attaching `Authorization: Bearer <jwt>` directly to `SERVER_API_URL`.
3. `requireUser()` and `requireRole()` enforce access server-side before rendering any protected page, redirecting unauthorized roles to their own dashboard (`dashboardPathFor`).

---

## Local Setup

### Prerequisites
- Node.js `20+`
- Running instance of **`pizzonic-server`** on port `8000`

### Installation & Run
```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables (`.env.local` / `.env`)
```env
# Local development (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:8000
API_PROXY_TARGET=

# Vercel production
# NEXT_PUBLIC_API_URL=https://pizzonic.vercel.app
# API_PROXY_TARGET=https://pizzonic-server.vercel.app
# NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### Scripts
- `npm run dev` — Start Next.js development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run `tsc --noEmit`
