# Gallery Noir — backend

REST API for Gallery Noir: Express 5 on Node 24 with PostgreSQL (`pg`). It handles
collector accounts (email-code sign-up and sign-in), the artwork and editions catalogue,
journal posts, contact messages, collector inquiries, wishlists, orders and image delivery.

## Quick start

```bash
npm ci
npm run setup        # creates .env from .env.example with a random local JWT secret
# fill DATABASE_URL, RESEND_API_KEY and EMAIL_FROM in .env
npm run db:setup     # apply the schema (repeatable)
npm run db:seed-media
npm run dev          # http://localhost:5000/api/health
```

`npm run dev` checks `.env` first (`npm run env:check`) and explains anything that is missing.
`.env` is never committed.

### Choosing a database for local work

- **Local PostgreSQL**: leave `DATABASE_URL` empty, set `DB_HOST`, `DB_PORT`, `DB_USER`,
  `DB_PASSWORD`, `DB_NAME` and `DB_SSL=false`.
- **The Render database**: Render → `gallery-noir-postgres` → Connect → **External** URL into
  `DATABASE_URL`, with `DB_SSL=true`. The Internal URL (`dpg-…-a`) only resolves inside
  Render. Writes from your computer go to the live data, so be careful.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start with automatic reload |
| `npm start` | Start without reload (used on Render) |
| `npm run setup` | Create `.env` from the template (never overwrites) |
| `npm run env:check` | Validate `.env` without connecting |
| `npm run db:setup` | Apply `database/schema.sql`; safe to repeat |
| `npm run db:seed-media` | Mirror `../frontend/public/media` into PostgreSQL; unchanged files are skipped |
| `npm run db:check` | Verify every required table and column |
| `npm run db:migrate:security` | Upgrade a database created before email codes existed (`database/security.sql`) |
| `npm test` | API, validation, security and schema tests against embedded PostgreSQL (PGlite) |
| `npm run lint` / `npm run check` | ESLint / lint and tests |

## Environment

| Variable | Notes |
| --- | --- |
| `NODE_ENV` | `production` on Render |
| `PORT` | Set by Render; `5000` locally |
| `DATABASE_URL` | PostgreSQL connection string. Takes precedence over the `DB_*` values |
| `DB_SSL`, `DB_SSL_REJECT_UNAUTHORIZED` | Production requires TLS. Certificate checks may only be off for Render's private `dpg-…-a` hosts, whose certificates are self-signed |
| `DB_CONNECTION_LIMIT` | Pool size, `5` on the free plan |
| `CORS_ORIGINS` | Comma-separated exact origins of the frontend, e.g. `https://gallery-noir.onrender.com` |
| `JWT_SECRET` | At least 32 random characters. Render generates it |
| `JWT_EXPIRES_IN`, `JWT_ISSUER`, `JWT_AUDIENCE`, `BCRYPT_ROUNDS` | Optional, defaults `1h`, `gallery-noir-api`, `gallery-noir-web`, `12` |
| `RESEND_API_KEY`, `EMAIL_FROM` | Email delivery for codes. Sender must be on a domain verified in Resend |
| `STUDIO_EMAIL` | Inbox that receives every contact message and collector inquiry, with the visitor as Reply-To. Unset: messages are only stored |
| `MEDIA_SOURCE_DIR` | Optional override for the image folder `db:seed-media` reads |

Production startup refuses a missing or local database, weak JWT secret, non-HTTPS CORS
origins and unencrypted database connections.

## Structure

```
app.js / server.js     Express app and the HTTP server (graceful shutdown)
config/                Environment validation and the PostgreSQL pool
routes/ controllers/   HTTP layer
models/                SQL queries (parameterised)
middleware/            Auth (JWT + session version), admin role, rate limits, errors
services/              Email (Resend), one-time codes, verification email template
database/              schema.sql (full, repeatable) and security.sql (upgrade only)
scripts/               Setup, env check, schema, media seed, schema check
test/                  node:test suites
```

## API

| Method and route | Access | Purpose |
| --- | --- | --- |
| `GET /api/health`, `/api/health/ready` | Public | Liveness / database readiness |
| `GET /api/media/*` | Public | Image stored in PostgreSQL |
| `POST /api/media` | Admin | Upload a JPEG, PNG or WebP image (raw body, up to 4 MB) |
| `GET /api/contacts`, `/api/inquiries`, `PATCH /:id/status`, `DELETE /:id` | Admin | Studio inbox |
| `POST /api/auth/register`, `/login`, `/verify`, `/forgot-password` | Public | Account flows with email codes |
| `GET /api/auth/me`, `PATCH /api/auth/me` | Signed in | Profile |
| `POST /api/auth/change-email`, `/change-password`, `/logout` | Signed in | Account security |
| `GET /api/wishlist`, `PUT`/`DELETE /api/wishlist/:slug` | Signed in | Saved works |
| `GET /api/artworks`, `/featured`, `/:idOrSlug` | Public | Artwork catalogue |
| `GET /api/products`, `/category/:category`, `/:idOrSlug` | Public | Studio editions |
| `GET /api/blog`, `/:idOrSlug` | Public | Journal |
| `POST /api/inquiries`, `/api/contacts` | Public | Collector inquiry / contact form, saved and emailed to `STUDIO_EMAIL` |
| `POST /api/orders`, `GET /api/orders/me`, `/:id` | Signed in | Orders (creating one needs `ORDERS_ENABLED=true`) |

Create, update and delete routes for catalogue content need an admin account. `ADMIN_EMAILS`
decides who that is; `npm run db:sync-admins` applies it and runs on every deploy. Run
`npm run db:seed-catalogue` once to fill an empty database with the site's catalogue.

## Security notes

Passwords are bcrypt-hashed (8–72 characters for new passwords). Email codes are HMAC-hashed,
single-use, expire after 10 minutes and allow five attempts; sends are limited per recipient.
JWTs are checked against the user's current session version, so a password change or
"sign out everywhere" revokes older tokens. Helmet, an explicit CORS allowlist, request size
limits and rate limits are on for every route. The full OWASP mapping is in
[docs/security.md](../docs/security.md).
