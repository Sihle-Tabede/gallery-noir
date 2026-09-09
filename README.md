> For local environment setup, follow [START_HERE.md](START_HERE.md). It includes the new automatic setup commands.

> Account security upgrade: follow [SECURITY_UPGRADE.md](SECURITY_UPGRADE.md) for the current OTP flow, migration, email settings and deployment commands. It supersedes earlier authentication and start-command instructions below.

# Gallery Noir

Gallery Noir is the digital studio of South African artist Mncedisi Simelane. The site presents the full artwork archive, available originals, studio editions, journal entries, collector inquiries and account access in one responsive React application.

## Run locally

```bash
npm install
npm run dev
```

The application opens at `http://localhost:5173`.

## Connect the API

Copy `.env.example` to `.env.local` and set the backend URL:

```env
VITE_API_URL=http://localhost:5000/api
```

Without an API URL, the public artwork, product, and journal collections use the bundled studio data so every visitor still sees a complete portfolio. Authentication and form submissions require the backend. When the API is connected, published PostgreSQL content and images from `/api/media/...` are used automatically, with the local collection retained as an outage-safe fallback.

## Live deployment

`netlify.toml` defines the production build and single-page application routing.
Keep the Netlify site connected to the frontend repository's `main` branch and
set:

```env
VITE_API_URL=https://gallery-noir-backend.onrender.com/api
```

A push to the connected branch triggers a new Netlify build. Database schema
and media synchronization are intentionally handled by the backend Render
deployment, not by the browser or Netlify.

## Quality checks

```bash
npm run check
```

The development server uses port `5173` strictly so it always matches the
backend's default CORS allowlist. If that port is already occupied, stop the
other process instead of allowing Vite to move silently to another port.

## Main routes

- `/` — studio home
- `/gallery` — full artwork archive
- `/marketplace` — available original works
- `/shop` — studio editions
- `/about` — artist profile and practice
- `/blog` — journal
- `/contact` — studio contact
- `/login` and `/register` — collector accounts

## Project structure

- `src/app` — route-level pages
- `src/components` — shared interface and home sections
- `src/styles` — global design tokens and scoped CSS modules
- `src/api` — API client, catalogue normalization and resilient fallbacks
- `src/lib` — local artwork, product and journal data
- `public/media/artworks` — portraits, narratives, places, sketchbook, and gestural works
- `public/media/merch` — product, lifestyle campaign, and production imagery
- `public/media/studio` — artist, exhibition, installation, process, and editorial photography
- `docs/media-manifest.csv` — authoritative map from each supplied source image to its reviewed title and final path

The media library contains one optimized WebP file per retained image. Timestamp filenames and exact duplicate uploads are not included in the final collection.
