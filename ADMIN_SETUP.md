# Admin panel

The admin panel lets you add, edit, reorder and delete portfolio projects and upload their images.

## Access

- Production: `https://<your-domain>/admin/login`
- Local: `http://localhost:5173/admin/login` (with `npm run dev` and `npm run dev:api` running)

Log in with the value of `ADMIN_PASSWORD`. Sessions are signed with `SESSION_SECRET` (set at least 32 random characters in production). Login is limited to 5 attempts per 15 minutes. The session token is kept in the browser's `localStorage` until you log out.

## What you can do

- Create, edit and delete projects (title, category, description, website URL, technologies, AI prompt)
- Set status: `COMPLETED`, `IN_PROGRESS` or `ON_HOLD`
- Mark projects as featured and set their display order
- Upload images; the first or primary image is used as the project thumbnail

## Images

Uploaded images are stored in the `images` table in Postgres (base64) and served from `/api/images/:id`. Nothing goes to an external image service, so backing up the database backs up the images too.

## API endpoints

Public:

- `GET /api/projects` – list projects
- `GET /api/projects/:id` – one project with its images
- `GET /api/images/:id` – an uploaded image
- `POST /api/contact` – contact and quote forms

Admin (require `Authorization: Bearer <token>` from the login response):

- `POST /api/admin/login`
- `GET /api/admin/projects`
- `POST /api/admin/projects`
- `PUT /api/admin/projects/:id`
- `PATCH /api/admin/projects/:id/status`
- `PATCH /api/admin/projects/:id/featured`
- `DELETE /api/admin/projects/:id`
- `POST /api/admin/upload/images`
