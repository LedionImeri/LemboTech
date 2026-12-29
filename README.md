# LemboTech

*Teknologjia, më afër teje.*

A B2C electronics store for the Kosovo market, built for the university seminar
"Understanding and Modeling of Business and E-Business". The interface is in
Albanian and prices are in euros. It is a demonstration: orders are simulated and
no payments are processed.

## Status

| Phase | Scope | State |
| --- | --- | --- |
| 1 | Project setup, design system, page shell | Done |
| 2 | Neon PostgreSQL and Prisma schema | Done |
| 3 | Authentication and roles | Done |
| 4 | Storefront and catalog | Next |
| 5 | Product details and cart | Planned |
| 6 | Checkout and orders | Planned |
| 7 | Admin dashboard | Planned |
| 8 | Demo product data | Planned |
| 9 | Testing and security review | Planned |
| 10 | GitHub and Vercel deployment | Planned |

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
  config/site.ts  Name, slogan, locale, currency
  lib/            Helpers: price formatting, environment validation
  server/db.ts    Database client, server only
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
- Totals, stock and roles are always decided on the server.
