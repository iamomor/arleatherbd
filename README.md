# Salma Signature — E-commerce Website

Next.js (App Router, TypeScript) + Tailwind + Clerk (role-based auth) + Supabase (Postgres + Storage). Custom admin panel. Cash on Delivery. No Prisma/Drizzle.

The site runs in **demo mode** with no keys: storefront, cart, request-order, checkout and admin preview all work with seed data; admin edits persist in the browser. Add the keys below to go live.

## Run locally

```bash
npm install
npm run dev
```

## Owner setup (one time)

### 1. Supabase
1. Create/open your Supabase project.
2. SQL Editor → paste `supabase/migrations/20261229000000_init.sql` → Run.
   Then paste `supabase/migrations/20261229010000_checkout_promo_tracking.sql` → Run
   (full checkout fields, promo codes incl. seeded WELCOME10, order tracking;
   run it before deploying code that uses it).
   Then paste `supabase/migrations/20261229020000_variants_brand.sql` → Run
   (colour × size variants with per-colour stock, Salma Signature brand
   settings, Facebook/address defaults; run before deploying that code).
   (Or with the CLI: `npx supabase link --project-ref <ref>` then `npx supabase db push`.)
   This creates tables, Row Level Security, the transactional `place_order` function,
   the public `product-images` storage bucket, and seeds the demo catalog (men's/women's shoes, bags, belts, wallets).
3. Project Settings → API: copy the Project URL, publishable (anon) key, and **service_role** key.
   The service_role key is a secret — it goes only into Vercel env vars, never into code or chat.
   If a database password or key was ever shared anywhere, reset it first.

### 2. Clerk
1. Create an application at dashboard.clerk.com (email + Google sign-in recommended).
2. Copy the Publishable key and Secret key into Vercel env vars.
3. Make yourself admin: Clerk Dashboard → Users → your user → Public metadata → `{ "role": "admin" }`.
   Alternative: put your email in the `ADMIN_EMAILS` env var.
4. Customers who sign up get the customer role automatically and can see their orders at `/account/orders`.
   Guest COD checkout stays available.

### 3. Vercel env vars
Project → Settings → Environment Variables (Production + Preview):

| Name | Value |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
| `ADMIN_EMAILS` | your admin email (comma-separated for several) |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable/anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role secret (server-only) |
| `RESEND_API_KEY` | Optional — email alerts for new orders (see below) |
| `RESEND_FROM_EMAIL` | Optional — verified sender, e.g. `Salma Signature <orders@yourdomain.com>` |
| `ADMIN_NOTIFICATION_EMAIL` | Optional — admin emails for order alerts, comma-separated for several admins (or set in Admin → Content & Settings) |
| `ORDER_WEBHOOK_URL` | Optional — Discord/Slack webhook URL for order alerts |

Then deploy: import the GitHub repo in Vercel, framework preset Next.js, no extra settings.
Note: Vercel's free Hobby plan is officially for personal/non-commercial use — for a live selling
shop, upgrade to Pro or move the same code to a commercial-friendly host.

## Catalog & filters
Full leather catalog: Men's Shoes (Formal/Boots/Loafers/Slides), Women's Shoes, Bags,
Belts, Wallets & Accessories. Variant sizes are labels — men's 39–44, women's 36–41,
belts 30/32/34/36/38, bags/wallets Free Size. Shop filters combine: search, category,
price range, size, colour, in/out of stock, on-sale only, and sort (incl. biggest
discount); the URL updates so filtered views are shareable. Discount badges and
strike-through compare prices show on cards. The homepage sale poster (after Featured
Collection) is edited in Admin → Content & Settings.

## Admin panel
`/admin` — dashboard, products CRUD (size-wise stock, image URL from Supabase Storage
`product-images` bucket), categories CRUD, orders with status flow, customers, and
Content & Settings (brand, phone, socials, hero, story, sale poster, delivery charges,
notification email — everything editable).

## Order notifications
Every order (checkout + request-order) creates a notification in the admin panel —
the bell in `/admin` shows the unread count; click to view and mark read.
Optional push channels, configured by env vars (failures never block an order):
- **Email (Resend, free tier):** sign up at resend.com → API Keys → create key →
  set `RESEND_API_KEY` in Vercel. Set `ADMIN_NOTIFICATION_EMAIL` (or the notification
  email in Admin → Content & Settings). Without a verified domain Resend only sends
  to your own account email from `onboarding@resend.dev`; verify your domain in
  Resend → Domains and set `RESEND_FROM_EMAIL` to send properly.
- **Webhook:** set `ORDER_WEBHOOK_URL` to a Discord channel webhook
  (Channel → Edit → Integrations → Webhooks) or Slack incoming webhook; each order
  posts a JSON message with customer, items and COD total.

## QA workflow test
```bash
npm run build
npm run start -- -p 3100        # terminal 1
node scripts/qa-workflow.mjs    # terminal 2 — user + admin flows, pass/fail counts
```

## Security notes
- Service-role key is used only in server code (`lib/supabase-server.ts`, `server-only`).
- RLS is on for every table; anon can only read active products/categories/settings.
- Order prices and stock are re-read inside the `place_order` Postgres transaction —
  the browser cannot tamper with prices or oversell the last pair.
- `.env.local` is gitignored; `.env.example` contains placeholders only.
