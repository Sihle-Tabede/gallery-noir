# Gallery Noir full-stack setup

The React frontend and PostgreSQL API use separate environment files. Database
credentials and JWT secrets belong only in the backend.

## 1. Start PostgreSQL and the backend

From `gallery-noir-backend`:

```powershell
Copy-Item .env.example .env
npm ci
npm run db:setup
npm run db:check
npm run dev
```

Configure `.env` with the local `gallery_noir` PostgreSQL role and database.
The API should report:

```text
Gallery Noir API listening on port 5000 (development)
```

Verify it from a second PowerShell window:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
Invoke-RestMethod http://localhost:5000/api/health/ready
```

The readiness response must contain `status: ready`.

## 2. Start the frontend

From `Gallery-Noir`:

```powershell
Copy-Item .env.example .env.local
npm ci
npm run dev
```

The frontend environment contains only:

```env
VITE_API_URL=http://localhost:5000/api
```

Open `http://localhost:5173`. Keep both terminal windows running.

## 3. Confirm integration

1. Create a collector account with a 10-digit South African mobile number.
2. Sign out and sign in again.
3. Submit a contact message.
4. Open an artwork or product inquiry and submit it.
5. Confirm the new rows in PostgreSQL under `users`, `contacts`, and
   `inquiries`.

Public artworks, products, and journal entries have local fallbacks, so those
pages remain useful when the API is unavailable. Authentication and submitted
forms intentionally require a working backend.

## Common problems

| Symptom | Check |
| --- | --- |
| Browser reports a CORS error | Frontend must be exactly `http://localhost:5173`, or its origin must be added to backend `CORS_ORIGINS`. |
| Registration returns `400` | Use a valid email, a 10-digit SA mobile number beginning with `0`, and a password containing letters and numbers. |
| API returns `401` | Sign in again; the stored JWT may be missing, expired, or signed with an older `JWT_SECRET`. |
| Backend reports `getaddrinfo ENOTFOUND dpg-...-a` | A Render Internal Database URL is being used outside Render. Use the External Database URL locally and set `DB_SSL=true`. |
| Backend cannot connect to local PostgreSQL | Ensure the `gallery_noir` role password exactly matches backend `DB_PASSWORD`. |
| Catalogue shows local content | This is expected when the database catalogue is empty or temporarily unavailable. |

## Before deployment

- Deploy the backend with a hosted PostgreSQL `DATABASE_URL`.
- Set a random production `JWT_SECRET` of at least 32 characters.
- Put the deployed frontend origin in backend `CORS_ORIGINS`.
- Set frontend `VITE_API_URL` to the deployed backend `/api` URL.
- Use the backend build command `npm ci && npm run db:setup && npm run db:seed-media && npm run db:check`.
- Never upload either project's real environment file to source control.
