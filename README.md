# LemboTech

*Teknologjia, më afër teje.*

A B2C electronics store for the Kosovo market, built for the university seminar
"Understanding and Modeling of Business and E-Business". The interface is in
Albanian and prices are in euros. It is a demonstration: orders are simulated and
no payments are processed.

Live site: https://lembotech-sandy.vercel.app

## Status

| Phase | Scope | State |
| --- | --- | --- |
| 1 | Project setup, design system, page shell | Done |
| 2 | Neon PostgreSQL and Prisma schema | Done |
| 3 | Authentication and roles | Done |
| 4 | Storefront and catalog | Done |
| 5 | Product details and cart | Done |
| 6 | Checkout and orders | Done |
| 7 | Admin dashboard | Done |
| 8 | Demo product data (100 products) | Done |
| 9 | Testing and security review | Done |
| 10 | GitHub and Vercel deployment | Done |

## Run it locally

Requires Node.js 24 (24.11 or newer).

```bash
npm install
npm run dev
```

Open http://localhost:3000. The site needs a filled-in `.env` and the database
tables; see below.

## Database

1. Create a project at https://neon.tech.
2. Copy `.env.example` to `.env`. In Neon, open **Connect** and copy the connection
   string twice: with pooling on into `DATABASE_URL`, with pooling off into
   `DIRECT_URL`.
3. Create the tables:

   ```bash
   npm run db:deploy
   ```

## Administrator

Set `ADMIN_EMAIL` in `.env`, then run this in a terminal and choose a password:

```bash
npm run admin:create
```

The password is typed without being shown and only its hash is stored. Run the
command again to reset it; that also ends the administrator's open sessions.

## Changing the database

To change the database later, edit `prisma/schema.prisma` and run
`npm run db:migrate -- --name what_changed`. Commit the new folder in
`prisma/migrations`. Never edit a migration that has already been applied.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | TypeScript in strict mode |
| `npm run lint` | ESLint, warnings count as errors |
| `npm test` | Unit tests |
| `npm run db:deploy` | Apply pending migrations |
| `npm run db:migrate` | Create a migration from schema changes (development) |
| `npm run admin:create` | Create the administrator or reset the password |
| `npm run db:status` | Compare the database with the migrations |
| `npm run db:studio` | Browse the data |

## Deployment

The site runs on Vercel. Every push to `main` is built and published automatically.

- Vercel needs two environment variables: `DATABASE_URL` (the pooled Neon address) and
  its own `AUTH_SECRET`. Leave out `AUTH_URL`; the address is detected.
- `vercel.json` runs the site in Frankfurt, next to the Neon database.
- The live site and a local copy with the same `DATABASE_URL` share one database.
- Vercel does not change the database. After adding a migration, run `npm run db:deploy`
  before pushing the code that needs it.

## Structure

```text
prisma/           Schema and migrations
scripts/          Command-line tools, such as the administrator setup
src/
  app/            Routes. (store) holds the public shop; admin gets its own layout.
  components/
    ui/           Generic building blocks: button, container
    layout/       Header, footer, wordmark, full-page messages
    home/         Homepage sections
    catalog/      Product card, filters, sorting, pagination
  config/site.ts  Name, slogan, locale, currency
  lib/            Helpers: price formatting, environment validation
  server/db.ts    Database client, server only
  server/catalog/ Product and category queries
  server/admin/   Everything behind /admin: orders, products, photos, users, statistics
  server/account/ Personal data, addresses, notifications, password change
  server/auth/    Login, registration, sessions and role checks
  proxy.ts        Sends visitors without a session to the login page
  generated/      Prisma client, created by npm install
```

Rules the later phases build on:

- Colors, radii and type sizes are defined once, in `src/app/globals.css`.
- Secrets are read only through `getServerEnv()` in `src/lib/env.ts`. The module
  cannot be imported into browser code.
- Prices leave the database as decimal strings and are shown with `formatPrice()`.
- The database itself rejects negative stock, inconsistent order totals, zero
  quantities and ratings outside 1 to 5.
- `prisma` and `@prisma/client` are pinned to the same version. Upgrade them together.
- Every admin page and admin action starts with `requireAdmin()`, every customer one
  with `requireUser()`. A check in a layout or in `proxy.ts` is not enough.
- The session cookie only identifies the user. Role and account status come from the
  database on every request.
- Update an `Account` row only when its password changes: that ends older sessions.
- The demo catalog is `src/data/catalog.ts`; photos are in `public/produktet-foto`, their
  credits in `src/data/image-credits.json`. Models and specifications are real, prices and
  stock are invented. `npm run db:seed` shows what would change, and
  `npm run db:seed -- --apply` saves it to the database in `.env`.
- Photos come from Wikimedia Commons under their own licenses, listed at
  `/burimet-e-fotove`. Add a credit with every new photo.
- The cart of a signed-in customer is in the database. Visitors have theirs in a cookie with
  product ids and quantities only; it moves to the account when they sign in. Prices and
  stock are always read from the database. Limits and the demo delivery price are in
  `src/lib/cart.ts`.
- An order is placed in one transaction (`src/server/orders/place-order.ts`) that locks the
  cart and the products, checks stock and prices, stores names and prices as they were, and
  lowers the stock. Submitting twice creates one order. After changing products or stock,
  call `updateTag(CATALOG_TAG)`.
- An order moves only along the steps in `nextStatuses` (`src/lib/orders.ts`). Cancelling is
  possible until it is sent, and returns the products to the stock in the same transaction.
- Photos uploaded by an administrator are drawn anew as WebP, stored in the `images` table
  and served at `/foto/<id>`. Uploads that nothing uses are deleted after a day.
- A product that was ordered can be hidden but not deleted, and a category with products
  cannot be deleted. Addresses (slugs) stay the same when a name changes.
- `npm run db:seed -- --apply` replaces changes made in the admin panel to the texts, prices
  and photos of the products in `src/data/catalog.ts`.
- Pages that read `params` need a `<Suspense>` placeholder. Without it they fail with error
  500 after `updateTag`, although the build passes.
- Every signed-in customer can write one review per product. A purchase is not required.
- If `npm run build` stops with `EPERM` inside `.next`, OneDrive has locked old build files.
  Delete `.next/server` and `.next/static` and build again, or keep the project outside
  OneDrive.
- Catalog filters live in the address bar only; `src/lib/catalog.ts` reads and writes
  them.
- The homepage, category lists and filter options are cached for about a minute. Code
  that changes products or categories must call `updateTag(CATALOG_TAG)`. The product
  list itself is never cached.
- Totals, stock and roles are always decided on the server.
- The content security policy in `next.config.ts` allows only this site as a source. Add a
  source there before using an outside script, font or image.
- `lockProducts` uses `FOR NO KEY UPDATE`. With `FOR UPDATE`, an order and a customer who
  signs in with a full cart can block each other.
