# Gallery Noir — frontend

The digital studio of South African artist Mncedisi Simelane: the artwork archive,
available originals, studio editions, journal, collector inquiries and accounts, in one
React single-page application.

## Quick start

```bash
npm ci
npm run dev        # http://localhost:5173
```

`npm run dev` first runs `npm run setup`, which creates `.env.development.local` pointing at a
local backend (`http://localhost:5000/api`). It never overwrites an existing file.

Without a reachable API, the public pages use the bundled catalogue in `src/data`, so every
visitor still sees a complete portfolio. Sign-in, accounts, the wishlist and form delivery
need the backend; without one, inquiry forms open a pre-filled email draft instead.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server on port 5173 (strict, to match the backend CORS allowlist) |
| `npm test` | Component tests (Vitest + Testing Library) |
| `npm run lint` | ESLint |
| `npm run build` | Production build. Requires a public HTTPS `VITE_API_URL` |
| `npm run check` | Lint, test and build together |

## Environment

| Variable | Example | Notes |
| --- | --- | --- |
| `VITE_API_URL` | `https://gallery-noir-api.onrender.com/api` | Public value compiled into the bundle. `/api` is appended if missing. |
| `VITE_SITE_URL` | `https://your-domain.co.za` | Optional. The site's address in link previews, canonical URLs and the sitemap. |
| `VITE_TURNSTILE_SITE_KEY` | | Optional. Turns on Cloudflare's bot check; see `docs/security.md`. |

No secrets belong in this project: every `VITE_` value ships to the browser.

## Project structure

```
src/
  App.jsx               Providers, routes and the page shell
  config/site.js        Studio details (name, email, Instagram, navigation): edit here only
  api/                  Axios client, session token, catalogue normalisers with offline fallback
  data/                 Bundled catalogue, journal and media library
  context/              Auth and wishlist state
  hooks/                useAsync (cancellable loading) and useArtworkFilters
  lib/                  Formatting and error helpers
  components/
    layout/             Header, footer, page header, section heading, page transition
    ui/                 Dialog, filter chips, toolbar, lightbox, media archive, SEO, loading state
    artwork/            Artwork card, grid, detail dialog, inquiry dialog, wishlist button, 3D room
    shop/               Product card
    auth/               Auth layout, password field, email-code form
    home/               Home page sections
    admin/              Studio admin: inbox, record forms and the journal editor
  pages/                One file per route, with its CSS module beside it
  styles/global.css     Design tokens and shared primitives
public/media/           Optimised WebP images (artworks, merch, studio)
docs/                   Media manifest
```

### Styling conventions

- Design tokens (colour, type scale, spacing, motion) are CSS custom properties in
  `src/styles/global.css`. Use them rather than literal values.
- Shared primitives are global classes: `container`, `section`, `eyebrow`, `h1`–`h3`,
  `display`, `lead`, `button button--primary|outline|ghost`, `form-field`, `chip`, `badge`,
  `frame`, `card`, `card-grid`.
- Anything specific to one component lives in a CSS module next to it.
- Typography: Instrument Serif for display, Inter for interface text.
- Palette: the original Gallery Noir dark theme: deep olive charcoal (`--bg`), warm cream
  text and a gold accent. Wrap a section in `tone-deep` to switch it to the darker band;
  every primitive inside adapts. Translucent colours are derived with `color-mix()`, so
  changing the base values in `:root` re-themes the whole site.

## Routes

`/` home · `/gallery` archive · `/shop` originals, T-shirts and bags (`/marketplace` redirects
here) · `/shop/:slug` merch item · `/checkout` cart checkout (order request) · `/about` artist · `/blog` and `/blog/:slug` journal ·
`/contact` · `/login` · `/register` · `/forgot-password` · `/account` and `/wishlist`
(signed in).

## Media

`public/media` holds one optimised WebP per image. `docs/media-manifest.csv` maps every
original upload to its reviewed title and final path, and `src/data/media-library.js` is
generated from it. These images are served by this static site; any `/media/...` path the API
returns for a bundled image is resolved to the local copy. The backend mirrors the same folder
into PostgreSQL (`npm run db:seed-media`), so there is only one copy to maintain.

## Deployment

This app is deployed together with the API from the repository root: see
[../docs/deployment.md](../docs/deployment.md).
