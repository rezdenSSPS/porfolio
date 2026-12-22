import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { Hono, type Context } from 'hono'
import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'

dotenv.config()

// Apply database migrations on startup (creates tables on a fresh Railway DB)
const { db } = await import('./lib/db.js')
try {
  await migrate(db, { migrationsFolder: path.resolve(process.cwd(), 'drizzle/migrations') })
  console.log('Database migrations applied')
} catch (err) {
  console.error('Migration error:', err)
}

// Seed the initial projects if the database is empty (idempotent)
try {
  const { ensureSeeded } = await import('./lib/seedData.js')
  await ensureSeeded()
} catch (err) {
  console.error('Seed error:', err)
}

const { default: apiApp } = await import('./local.js')

const app = new Hono()

// Mount API routes
app.route('/', apiApp)

// In production, serve the built frontend
const distPath = path.resolve(process.cwd(), 'dist')
if (fs.existsSync(distPath)) {
  // SPA fallback: serve index.html for any non-API, non-file route, with that page's
  // title, description, preview image, structured data and H1 already in the HTML, so link
  // previews, crawlers and audits see the right page without running any script.
  // The home page goes through this too, before the static files would serve the raw index.html.
  const { withPageMeta } = await import('./lib/pageMeta.js')
  const { studioRedirect, studioRedirectOn, withStudioLinks } = await import('./lib/studioRedirect.js')
  const rawHtml = fs.readFileSync(path.join(distPath, 'index.html'), 'utf-8')
  const indexHtml = studioRedirectOn() ? withStudioLinks(rawHtml) : rawHtml
  if (studioRedirectOn()) app.use('*', studioRedirect)
  const page = (c: Context) => c.html(withPageMeta(indexHtml, new URL(c.req.url).pathname))
  app.get('/', page)
  app.get('/index.html', (c) => c.html(withPageMeta(indexHtml, '/')))
  app.use('/*', serveStatic({ root: './dist' }))
  app.get('*', page)
}

const PORT = process.env.PORT || 3001

serve({
  fetch: app.fetch,
  port: Number(PORT),
}, (info) => {
  console.log(`Server running on http://localhost:${info.port}`)
})
