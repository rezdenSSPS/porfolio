# Deploying to Railway

The whole site runs as one Railway service: the Hono server handles `/api/*` and serves the built React app for every other route. A Railway PostgreSQL database holds projects and uploaded images.

## How it works

`railway.json` configures the service:

- **Build:** `npm install && npm run build` (Nixpacks, Node 22 from `engines` in `package.json`)
- **Start:** `npm start`, which runs `api/server.ts`
- **Restart policy:** on failure, up to 10 retries

On every start the server:

1. Applies any pending migrations from `drizzle/migrations`.
2. Inserts the initial projects if the `projects` table is empty (it never overwrites existing data).
3. Serves the API and the files in `dist/`, with an SPA fallback to `index.html`.

So a fresh database needs no manual setup.

## First-time setup

1. Create a Railway project and add a **PostgreSQL** database.
2. Add a service from this GitHub repository. Railway picks up `railway.json`.
3. In the service's **Variables**, set:
   - `DATABASE_URL` – reference the database's variable: `${{Postgres.DATABASE_URL}}`
   - `ADMIN_PASSWORD` – a strong password for the admin panel
   - `SESSION_SECRET` – at least 32 random characters (`openssl rand -hex 32`); signs admin session tokens. Without it, admin sessions reset on every restart.
   - Optional: `ALLOWED_ORIGINS` – comma-separated CORS origins (defaults to `https://reznicek.xyz,https://www.reznicek.xyz`)
   - `RESEND_API_KEY` – from the Resend dashboard (the sending domain must be verified in Resend)
   - `PAGESPEED_API_KEY` – Google Cloud API key with the PageSpeed Insights API enabled (free); without it the free web audit only runs its basic checks
   - Optional: `RESEND_FROM`, `CONTACT_TO`
4. Under **Settings → Networking**, generate a domain or add the custom domain and point DNS at it.
5. Deploy. Pushing to `master` redeploys automatically.

## Changing the database schema

1. Edit `drizzle/schema.ts`.
2. Run `npm run db:generate` locally and commit the new files in `drizzle/migrations/`.
3. Push. The migration runs when the new deploy starts.

## Checking a deploy

```bash
curl https://<your-domain>/api/projects
```

It should return `{"success":true,"data":[...]}`. If something fails, open the service's **Deployments → Logs** in Railway; migration and seed errors are logged at startup.

## Troubleshooting

- **API returns 500 / "relation does not exist":** migrations failed at startup. Check the logs and that `DATABASE_URL` points at the right database.
- **Contact form fails:** `RESEND_API_KEY` is missing or the sender domain is not verified in Resend.
- **Admin login says invalid password:** `ADMIN_PASSWORD` is not set on the service, or the service was not redeployed after setting it.
