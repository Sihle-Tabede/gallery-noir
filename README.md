# Gallery Noir

The digital studio of South African artist Mncedisi Simelane: artwork archive, available
originals, studio editions, journal, collector inquiries and accounts.

| Folder | What it is | Stack |
| --- | --- | --- |
| [`frontend/`](frontend/README.md) | The website | React 19, Vite, React Router |
| [`backend/`](backend/README.md) | The REST API | Express 5, PostgreSQL, Resend email |
| `docs/` | [Deployment](docs/deployment.md), [own domain](docs/domain.md) and [security](docs/security.md) guides | Render, OWASP Top 10:2025 |
| `render.yaml` | Creates the database, API and site on Render | |

## Run locally

Requires Node 24.

```bash
npm run install:all
cd backend && npm run setup   # creates backend/.env, then fill DATABASE_URL, RESEND_API_KEY, EMAIL_FROM
cd ..
npm run dev:api               # terminal 1 → http://localhost:5000/api/health
npm run dev:web               # terminal 2 → http://localhost:5173
```

The site also runs on its own (`npm run dev:web`): without the API it shows the bundled
catalogue, and forms open a pre-filled email instead of sending.

`npm run check` lints, tests and builds both apps. The frontend build needs a public HTTPS
`VITE_API_URL`, for example
`VITE_API_URL=https://gallery-noir-api.onrender.com/api npm run check`.

## Deploy

Render → New → Blueprint → this repository. Details, required values and post-deploy checks:
[docs/deployment.md](docs/deployment.md).
