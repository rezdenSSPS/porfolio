# reznicek.xyz – portfolio

Personal portfolio and quote site for freelance web, mobile and custom development. The public site is in Czech; it has project showcases, service pricing, quote request forms and a password-protected admin panel for managing projects.

## Stack

- **Frontend:** React 19, TypeScript, Vite 7, Tailwind CSS 4, Framer Motion, React Router
- **API:** [Hono](https://hono.dev) on Node 22 (`api/`)
- **Database:** PostgreSQL with [Drizzle ORM](https://orm.drizzle.team) (`drizzle/`)
- **Images:** stored in Postgres and served from `GET /api/images/:id`
- **Email:** contact and quote forms send mail through [Resend](https://resend.com)
- **Hosting:** [Railway](https://railway.com), one service that serves both the API and the built frontend

## Project layout

```
api/
  server.ts        # entry point: runs migrations, seeds, mounts the API, serves dist/
  local.ts         # all /api routes (public + admin)
  lib/db.ts        # Drizzle + node-postgres connection
  lib/contact.ts   # contact form handling and Resend emails
  lib/seedData.ts  # initial projects, inserted only when the DB is empty
drizzle/
  schema.ts        # database schema
  migrations/      # SQL migrations (applied automatically on startup)
scripts/
  seed.ts          # manual reseed (wipes all projects first)
src/
  components/      # page sections, admin panel, forms
  pages/           # route pages, incl. the inquiry wizard (/poptavka) and call booking (/rezervace)
  lib/             # API client, form schemas, helpers
public/            # static files, legal pages, sitemap
```

## Local development

Requirements: Node 22 and a PostgreSQL database (local or a Railway database's public URL).

```bash
npm install
cp .env.example .env   # then fill in the values
```

Run the API and the frontend in two terminals:

```bash
npm run dev:api   # Hono API on http://localhost:3001 (applies migrations and seeds on start)
npm run dev       # Vite on http://localhost:5173, proxies /api to the API
```

The admin panel is at `http://localhost:5173/admin/login`. See [ADMIN_SETUP.md](ADMIN_SETUP.md).

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `ADMIN_PASSWORD` | yes | Password for the admin panel |
| `RESEND_API_KEY` | for email | Resend API key used by the contact and quote forms |
| `RESEND_FROM` | no | Sender address (defaults to the site owner's address) |
| `CONTACT_TO` | no | Where form submissions are delivered (defaults to the site owner's address) |
| `BOOKING_HOURS` | no | Hours when calls can be booked, Prague time (default `9-17`) |
| `BOOKING_WEEKDAYS` | no | Bookable weekdays, 1 = Monday (default `1-5`); Czech public holidays are always off |
| `BOOKING_DAYS` | no | How many days ahead people can book (default `21`) |
| `BOOKING_LEAD_HOURS` | no | Minimum notice before a call (default `12`) |
| `PAGESPEED_API_KEY` | for the audit | Google PageSpeed Insights API key for `/audit-webu`. Without it only the basic checks run (Google's keyless quota is shared and usually used up) |
| `SITE_URL` | no | Base URL used in client-zone login links (default `https://reznicek.xyz`) |
| `STUDIO_REDIRECT` | no | `on` sends services, industries, projects, demos and tools to the same path on lwkstudio.com (301). Turn on only once that site is live |
| `PORT` | no | API port, default `3001`. Railway sets this automatically. |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run dev:api` | API server with migrations and seeding |
| `npm run build` | Type-check and build the frontend into `dist/` |
| `npm start` | Production server (API + `dist/`) |
| `npm run lint` | ESLint |
| `npm run db:generate` | Generate a new migration after changing `drizzle/schema.ts` |
| `npm run db:migrate` | Apply migrations manually (the server also does this on start) |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run db:seed` | **Deletes all projects** and inserts the initial set again |

## Deployment

The site deploys to Railway. See [DEPLOY.md](DEPLOY.md).
