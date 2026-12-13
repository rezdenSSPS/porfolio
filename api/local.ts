import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { db, schema } from './lib/db.js'
import { eq, desc, asc, sql } from 'drizzle-orm'
import { handleContactForm } from './lib/contact.js'
import { BookingError, createBooking, freeSlots, upcomingBookings } from './lib/booking.js'
import { isAuthorized, issueSessionToken, verifyAdminPassword } from './lib/auth.js'
import { rateLimit } from './lib/rateLimit.js'
import { AuditError, emailAudit, runAudit } from './lib/audit.js'
import clientZone from './lib/clientZone.js'

const app = new Hono().basePath('/api')

// The frontend is served from the same origin, so CORS only needs to allow
// the production domains (override with a comma-separated ALLOWED_ORIGINS).
const DEFAULT_ORIGINS = ['https://reznicek.xyz', 'https://www.reznicek.xyz']
const DEV_ORIGINS = ['http://localhost:5173', 'http://localhost:3001']
const allowedOrigins = new Set(
  process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
    : process.env.NODE_ENV === 'production'
      ? DEFAULT_ORIGINS
      : [...DEFAULT_ORIGINS, ...DEV_ORIGINS]
)

// Image payload sent by the admin dashboard
type IncomingImage = {
  url?: string
  imageUrl?: string
  isPrimary?: boolean
  order?: number
}

app.use(
  '*',
  cors({
    origin: (origin) => (allowedOrigins.has(origin) ? origin : null),
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  })
)

app.use('*', async (c, next) => {
  await next()
  c.header('X-Content-Type-Options', 'nosniff')
})

// Brute-force protection for the admin password: 5 attempts per 15 minutes.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many login attempts. Try again in 15 minutes.',
})

// Spam protection for the contact/quote forms: 5 submissions per hour.
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Příliš mnoho odeslaných zpráv. Zkuste to prosím později.',
})

// Call bookings: 5 per hour per visitor.
const bookingLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Příliš mnoho rezervací. Zkuste to prosím později.',
})

// Free web audit: each run calls Google PageSpeed (about 20 s), so 6 per hour.
const auditLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 6,
  message: 'Za hodinu můžete spustit nejvýš 6 auditů. Zkuste to prosím později.',
})
const auditEmailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Příliš mnoho e-mailů. Zkuste to prosím později.',
})

// Every /admin route except login requires a valid signed session token.
app.use('/admin/*', async (c, next) => {
  if (c.req.path === '/api/admin/login') return next()
  if (!isAuthorized(c)) {
    return c.json({ success: false, error: 'Unauthorized' }, 401)
  }
  await next()
})

app.use('*', async (c, next) => {
  if (c.req.method === 'GET') {
    c.header(
      'Cache-Control',
      c.req.path.startsWith('/api/admin/') ? 'private, no-store' : 's-maxage=1, stale-while-revalidate=59'
    )
  }
  await next()
})

// Client zone: /api/klient/* for clients, /api/admin/clients… behind the admin check above
app.route('/', clientZone)

app.get('/projects', async (c) => {
  try {
    const projects = await db.query.projects.findMany({
      where: eq(schema.projects.status, 'COMPLETED'),
      with: {
        images: {
          orderBy: (images, { asc }) => [asc(images.order)]
        }
      },
      orderBy: (projects, { desc, asc }) => [
        desc(projects.featured),
        asc(projects.order),
        desc(projects.createdAt)
      ]
    })

    return c.json({
      success: true,
      data: projects,
      count: projects.length,
    })
  } catch (error) {
    console.error('Error fetching projects:', error)
    return c.json({ success: false, error: 'Failed to fetch projects' }, 500)
  }
})

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

app.get('/projects/:id', async (c) => {
  try {
    const id = c.req.param('id')

    // Ids are UUIDs; anything else (e.g. bots hitting /api/projects/admin)
    // would throw a Postgres cast error, so reject it as a clean 404.
    if (!UUID_RE.test(id)) {
      return c.json({ success: false, error: 'Project not found' }, 404)
    }

    const project = await db.query.projects.findFirst({
      where: eq(schema.projects.id, id),
      with: {
        images: {
          orderBy: (images, { asc }) => [asc(images.order)]
        }
      }
    })

    if (!project) {
      return c.json({ success: false, error: 'Project not found' }, 404)
    }

    return c.json({ success: true, data: project })
  } catch (error) {
    console.error('Error fetching project:', error)
    return c.json({ success: false, error: 'Failed to fetch project' }, 500)
  }
})

app.get('/', (c) => {
  return c.json({
    message: 'Portfolio API',
    version: '1.0.0',
    endpoints: {
      projects: '/api/projects',
    }
  })
})

// GET /api/images/:id - serve a binary image stored in the database
app.get('/images/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const image = await db.query.images.findFirst({
      where: eq(schema.images.id, id),
    })

    if (!image) {
      return c.json({ success: false, error: 'Image not found' }, 404)
    }

    const buffer = Buffer.from(image.data, 'base64')
    c.header('Content-Type', image.mimeType)
    c.header('Cache-Control', 'public, max-age=31536000, immutable')
    return c.body(buffer)
  } catch (error) {
    console.error('Error serving image:', error)
    return c.json({ success: false, error: 'Failed to serve image' }, 500)
  }
})

// Contact form
app.post('/contact', contactLimiter, async (c) => {
  try {
    const body = await c.req.json()
    // honeypot: bots fill the hidden field; pretend it worked
    if (body?.website) return c.json({ success: true, message: 'OK' })
    const result = await handleContactForm(body)
    return c.json({ success: true, message: result.message })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return c.json({ success: false, error: message || 'Unknown error' }, 400)
  }
})

// Free 15-minute call slots for the next few weeks
app.get('/booking/slots', async (c) => {
  try {
    const days = await freeSlots()
    c.header('Cache-Control', 'no-store')
    return c.json({ success: true, data: { days, minutes: 15 } })
  } catch (error) {
    console.error('Error loading slots:', error)
    return c.json({ success: false, error: 'Nepodařilo se načíst volné termíny.' }, 500)
  }
})

// Book a call
app.post('/booking', bookingLimiter, async (c) => {
  const body = await c.req.json().catch(() => ({}))
  // honeypot: bots fill the hidden field; pretend it worked
  if (body?.website) return c.json({ success: true, data: { when: '' } })
  try {
    const data = await createBooking(body)
    return c.json({ success: true, data })
  } catch (error) {
    if (error instanceof BookingError) {
      return c.json({ success: false, error: error.message }, error.status as 400 | 409)
    }
    console.error('Booking failed:', error)
    return c.json({ success: false, error: 'Rezervace se nepodařila. Zkuste to prosím znovu.' }, 500)
  }
})

// Free mini audit of a website (speed, mobile, SEO)
app.post('/audit', auditLimiter, async (c) => {
  const body = await c.req.json().catch(() => ({}))
  try {
    const data = await runAudit(body?.url)
    c.header('Cache-Control', 'no-store')
    return c.json({ success: true, data })
  } catch (error) {
    if (error instanceof AuditError) {
      return c.json({ success: false, error: error.message }, error.status as 400)
    }
    console.error('Audit failed:', error)
    return c.json({ success: false, error: 'Audit se nepodařil. Zkuste to prosím znovu.' }, 500)
  }
})

// Send the audit to the visitor's e-mail (and the lead to the owner)
app.post('/audit/email', auditEmailLimiter, async (c) => {
  const body = await c.req.json().catch(() => ({}))
  // honeypot: bots fill the hidden field; pretend it worked
  if (body?.website) return c.json({ success: true })
  try {
    await emailAudit(body ?? {})
    return c.json({ success: true })
  } catch (error) {
    if (error instanceof AuditError) {
      return c.json({ success: false, error: error.message }, error.status as 400)
    }
    console.error('Audit email failed:', error)
    return c.json({ success: false, error: 'E-mail se nepodařilo odeslat. Zkuste to prosím znovu.' }, 500)
  }
})

// === ADMIN ROUTES ===

// GET /api/admin/bookings: upcoming calls
app.get('/admin/bookings', async (c) => {
  const data = await upcomingBookings()
  return c.json({ success: true, data })
})

// DELETE /api/admin/bookings/:id: cancel a call and free its slot
app.delete('/admin/bookings/:id', async (c) => {
  const id = c.req.param('id')
  if (!/^[0-9a-f-]{36}$/i.test(id)) return c.json({ success: false, error: 'Invalid id' }, 400)
  await db.delete(schema.bookings).where(eq(schema.bookings.id, id))
  return c.json({ success: true })
})

// POST /api/admin/login
app.post('/admin/login', loginLimiter, async (c) => {
  const body = await c.req.json().catch(() => ({}))

  if (verifyAdminPassword(body?.password)) {
    const { token, expiresAt } = issueSessionToken()
    return c.json({
      success: true,
      token,
      expiresAt,
      message: 'Login successful'
    })
  }
  
  return c.json({
    success: false,
    message: 'Invalid password'
  }, 401)
})

// GET /api/admin/projects - Get all projects (admin)
app.get('/admin/projects', async (c) => {
  const projectsData = await db
    .select()
    .from(schema.projects)
    .orderBy(desc(schema.projects.createdAt))

  const projectIds = projectsData.map(p => p.id)
  let imagesData: typeof schema.projectImages.$inferSelect[] = []
  
  if (projectIds.length > 0) {
    imagesData = await db
      .select()
      .from(schema.projectImages)
      .where(sql`${schema.projectImages.projectId} IN ${projectIds}`)
      .orderBy(asc(schema.projectImages.order))
  }

  const projectsWithImages = projectsData.map(project => ({
    ...project,
    images: imagesData.filter(img => img.projectId === project.id)
  }))

  return c.json({
    success: true,
    data: projectsWithImages,
  })
})

// POST /api/admin/projects - Create project
app.post('/admin/projects', async (c) => {
  const body = await c.req.json()
  const { title, category, description, websiteUrl, technologies, aiPrompt, status, featured, order } = body
  const images = body.images as IncomingImage[] | undefined

  const primaryImage = images?.find((img) => img.isPrimary) || images?.[0]
  const imageUrl = primaryImage?.url || primaryImage?.imageUrl || null

  const project = await db.insert(schema.projects).values({
    title,
    category,
    description,
    websiteUrl,
    technologies: technologies || [],
    aiPrompt,
    status: status || 'COMPLETED',
    featured: featured || false,
    order: order || 0,
    imageUrl,
  }).returning()

  if (images && images.length > 0) {
    const validImages = images
      .filter((img) => img.imageUrl || img.url)
      .map((img, idx) => ({
        projectId: project[0].id,
        imageUrl: (img.imageUrl || img.url)!,
        isPrimary: img.isPrimary || idx === 0,
        order: img.order ?? idx,
      }))
    
    if (validImages.length > 0) {
      await db.insert(schema.projectImages).values(validImages)
    }
  }

  return c.json({
    success: true,
    data: project[0],
  }, 201)
})

// PUT /api/admin/projects/:id - Update project
app.put('/admin/projects/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()
  const { title, category, description, websiteUrl, technologies, aiPrompt, status, featured, order } = body
  const images = body.images as IncomingImage[] | undefined

  const primaryImage = images?.find((img) => img.isPrimary) || images?.[0]
  const imageUrl = primaryImage?.url || primaryImage?.imageUrl || null

  const project = await db.update(schema.projects)
    .set({
      title,
      category,
      description,
      websiteUrl,
      technologies,
      aiPrompt,
      status,
      featured,
      order,
      imageUrl,
      updatedAt: new Date(),
    })
    .where(eq(schema.projects.id, id))
    .returning()

  if (!project || project.length === 0) {
    return c.json({ success: false, error: 'Project not found' }, 404)
  }

  if (images && Array.isArray(images)) {
    await db.delete(schema.projectImages).where(eq(schema.projectImages.projectId, id))
    
    if (images.length > 0) {
      const validImages = images
        .filter((img) => img.imageUrl || img.url)
        .map((img, idx) => ({
          projectId: id,
          imageUrl: (img.imageUrl || img.url)!,
          isPrimary: img.isPrimary || idx === 0,
          order: img.order ?? idx,
        }))
      
      if (validImages.length > 0) {
        await db.insert(schema.projectImages).values(validImages)
      }
    }
  }

  return c.json({
    success: true,
    data: project[0],
  })
})

// DELETE /api/admin/projects/:id - Delete project
app.delete('/admin/projects/:id', async (c) => {
  const id = c.req.param('id')
  await db.delete(schema.projects).where(eq(schema.projects.id, id))

  return c.json({
    success: true,
    message: 'Project deleted successfully',
  })
})

// PATCH /api/admin/projects/:id/status - Update project status
app.patch('/admin/projects/:id/status', async (c) => {
  const id = c.req.param('id')
  const { status } = await c.req.json()

  if (!['IN_PROGRESS', 'COMPLETED', 'ON_HOLD'].includes(status)) {
    return c.json({ success: false, error: 'Invalid status' }, 400)
  }

  const project = await db.update(schema.projects)
    .set({ status, updatedAt: new Date() })
    .where(eq(schema.projects.id, id))
    .returning()

  if (!project || project.length === 0) {
    return c.json({ success: false, error: 'Project not found' }, 404)
  }

  return c.json({
    success: true,
    data: project[0],
  })
})

// PATCH /api/admin/projects/:id/featured - Update featured status
app.patch('/admin/projects/:id/featured', async (c) => {
  const id = c.req.param('id')
  const { featured } = await c.req.json()

  const project = await db.update(schema.projects)
    .set({ featured, updatedAt: new Date() })
    .where(eq(schema.projects.id, id))
    .returning()

  if (!project || project.length === 0) {
    return c.json({ success: false, error: 'Project not found' }, 404)
  }

  return c.json({
    success: true,
    data: project[0],
  })
})

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])

// POST /api/admin/upload/images - Store uploaded images in the database
app.post('/admin/upload/images', async (c) => {
  try {
    const formData = await c.req.formData()
    const files = formData.getAll('files')

    if (!files || files.length === 0) {
      return c.json({ success: false, error: 'No files uploaded' }, 400)
    }

    // Only raster images: anything else (HTML, SVG) would be served back from
    // our own origin by /api/images/:id and could run script there.
    for (const file of files) {
      if (!(file instanceof File) || !ALLOWED_IMAGE_TYPES.has(file.type)) {
        const type = file instanceof File ? file.type || 'unknown' : 'not a file'
        return c.json({ success: false, error: `Unsupported file type: ${type}` }, 400)
      }
    }

    const uploadedImages: { url: string; publicId: string }[] = []

    for (const file of files) {
      if (file instanceof File) {
        const arrayBuffer = await file.arrayBuffer()
        const base64 = Buffer.from(arrayBuffer).toString('base64')
        const mimeType = file.type

        const inserted = await db.insert(schema.images).values({
          data: base64,
          mimeType,
        }).returning({ id: schema.images.id })

        const id = inserted[0].id
        uploadedImages.push({
          url: `/api/images/${id}`,
          publicId: id,
        })
      }
    }

    return c.json({
      success: true,
      data: uploadedImages,
    })
  } catch (error) {
    console.error('Upload error:', error)
    return c.json({ success: false, error: 'Failed to upload images' }, 500)
  }
})

export default app
