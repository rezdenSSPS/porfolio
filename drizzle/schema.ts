import { 
  pgTable, 
  uuid, 
  varchar, 
  text, 
  boolean, 
  integer, 
  timestamp, 
  pgEnum,
  index,
  uniqueIndex
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Enums
export const projectStatusEnum = pgEnum('project_status', [
  'IN_PROGRESS',
  'COMPLETED',
  'ON_HOLD'
])

// Projects table
export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: varchar('title', { length: 255 }).notNull(),
  category: varchar('category', { length: 100 }).notNull(),
  description: text('description').notNull(),
  imageUrl: varchar('image_url', { length: 500 }),
  websiteUrl: varchar('website_url', { length: 500 }),
  technologies: text('technologies').array().notNull().default([]),
  aiPrompt: text('ai_prompt'),
  status: projectStatusEnum('status').notNull().default('COMPLETED'),
  featured: boolean('featured').notNull().default(false),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  statusIdx: index('projects_status_idx').on(table.status),
  featuredIdx: index('projects_featured_idx').on(table.featured),
  createdAtIdx: index('projects_created_at_idx').on(table.createdAt),
  orderIdx: index('projects_order_idx').on(table.order),
  // Composite index for common query patterns
  statusFeaturedOrderIdx: index('projects_status_featured_order_idx').on(
    table.status,
    table.featured,
    table.order
  ),
}))

// Binary image storage (replaces Cloudinary). Stores base64-encoded image data
// directly in Postgres; served via GET /api/images/:id.
export const images = pgTable('images', {
  id: uuid('id').primaryKey().defaultRandom(),
  data: text('data').notNull(),
  mimeType: varchar('mime_type', { length: 100 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

// Project Images table
export const projectImages = pgTable('project_images', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  imageUrl: varchar('image_url', { length: 500 }).notNull(),
  isPrimary: boolean('is_primary').notNull().default(false),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  projectIdIdx: index('project_images_project_id_idx').on(table.projectId),
}))

// 15-minute calls booked on the site. One row per taken slot: the unique index
// on start_at is what stops two people booking the same time.
export const bookings = pgTable('bookings', {
  id: uuid('id').primaryKey().defaultRandom(),
  startAt: timestamp('start_at', { withTimezone: true }).notNull(),
  name: varchar('name', { length: 200 }).notNull(),
  email: varchar('email', { length: 320 }).notNull(),
  phone: varchar('phone', { length: 50 }).notNull(),
  channel: varchar('channel', { length: 20 }).notNull().default('phone'),
  topic: text('topic').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  startAtIdx: uniqueIndex('bookings_start_at_idx').on(table.startAt),
}))

/* ---------- Client zone ----------
 * A client logs in with a one-time link sent to their email and sees their
 * projects: stage, next step, milestones, invoices and shared files.
 * Everything here is created by the admin; a client can only upload files.
 */

export const clients = pgTable('clients', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 200 }).notNull(),
  // stored lowercased; the login form looks clients up by it
  email: varchar('email', { length: 320 }).notNull(),
  company: varchar('company', { length: 200 }).notNull().default(''),
  // bumped to sign the client out everywhere (part of every session token)
  sessionVersion: integer('session_version').notNull().default(1),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  emailIdx: uniqueIndex('clients_email_idx').on(table.email),
}))

// One-time login links. Only a SHA-256 hash of the token is stored.
export const clientLoginTokens = pgTable('client_login_tokens', {
  id: uuid('id').primaryKey().defaultRandom(),
  clientId: uuid('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  tokenHash: varchar('token_hash', { length: 64 }).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  tokenHashIdx: uniqueIndex('client_login_tokens_hash_idx').on(table.tokenHash),
  clientIdx: index('client_login_tokens_client_idx').on(table.clientId),
}))

export const clientProjects = pgTable('client_projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  clientId: uuid('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 200 }).notNull(),
  // brief | design | build | review | live | paused
  stage: varchar('stage', { length: 20 }).notNull().default('brief'),
  summary: text('summary').notNull().default(''),
  nextStep: text('next_step').notNull().default(''),
  // who the next step waits on: me | client
  nextStepOwner: varchar('next_step_owner', { length: 10 }).notNull().default('me'),
  previewUrl: varchar('preview_url', { length: 500 }).notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  clientIdx: index('client_projects_client_idx').on(table.clientId),
}))

export const clientMilestones = pgTable('client_milestones', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => clientProjects.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 200 }).notNull(),
  dueDate: varchar('due_date', { length: 10 }), // YYYY-MM-DD
  done: boolean('done').notNull().default(false),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  projectIdx: index('client_milestones_project_idx').on(table.projectId),
}))

export const clientInvoices = pgTable('client_invoices', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => clientProjects.id, { onDelete: 'cascade' }),
  number: varchar('number', { length: 50 }).notNull(),
  label: varchar('label', { length: 200 }).notNull().default(''),
  amountHal: integer('amount_hal').notNull(), // haléře (1 Kč = 100)
  issuedOn: varchar('issued_on', { length: 10 }).notNull(), // YYYY-MM-DD
  dueOn: varchar('due_on', { length: 10 }), // YYYY-MM-DD
  // unpaid | paid | cancelled
  status: varchar('status', { length: 20 }).notNull().default('unpaid'),
  url: varchar('url', { length: 500 }).notNull().default(''),
  // optional uploaded PDF (client_files row)
  fileId: uuid('file_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  projectIdx: index('client_invoices_project_idx').on(table.projectId),
}))

// Shared materials: an uploaded file (data) or just a link (url).
export const clientFiles = pgTable('client_files', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => clientProjects.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  url: varchar('url', { length: 500 }).notNull().default(''),
  data: text('data'), // base64, never served inline
  mimeType: varchar('mime_type', { length: 100 }).notNull().default(''),
  size: integer('size').notNull().default(0),
  // admin | client
  uploadedBy: varchar('uploaded_by', { length: 10 }).notNull().default('admin'),
  // invoice PDFs are listed under their invoice, not with the materials
  hidden: boolean('hidden').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  projectIdx: index('client_files_project_idx').on(table.projectId),
}))

// Define relations
export const projectsRelations = relations(projects, ({ many }) => ({
  images: many(projectImages),
}))

export const projectImagesRelations = relations(projectImages, ({ one }) => ({
  project: one(projects, {
    fields: [projectImages.projectId],
    references: [projects.id],
  }),
}))

export const clientsRelations = relations(clients, ({ many }) => ({
  projects: many(clientProjects),
}))

export const clientProjectsRelations = relations(clientProjects, ({ one, many }) => ({
  client: one(clients, { fields: [clientProjects.clientId], references: [clients.id] }),
  milestones: many(clientMilestones),
  invoices: many(clientInvoices),
  files: many(clientFiles),
}))

export const clientMilestonesRelations = relations(clientMilestones, ({ one }) => ({
  project: one(clientProjects, { fields: [clientMilestones.projectId], references: [clientProjects.id] }),
}))

export const clientInvoicesRelations = relations(clientInvoices, ({ one }) => ({
  project: one(clientProjects, { fields: [clientInvoices.projectId], references: [clientProjects.id] }),
}))

export const clientFilesRelations = relations(clientFiles, ({ one }) => ({
  project: one(clientProjects, { fields: [clientFiles.projectId], references: [clientProjects.id] }),
}))

// Type definitions
export type Project = typeof projects.$inferSelect
export type NewProject = typeof projects.$inferInsert
export type ProjectImage = typeof projectImages.$inferSelect
export type NewProjectImage = typeof projectImages.$inferInsert
export type Image = typeof images.$inferSelect
export type NewImage = typeof images.$inferInsert
export type Booking = typeof bookings.$inferSelect
export type NewBooking = typeof bookings.$inferInsert
export type Client = typeof clients.$inferSelect
export type ClientProject = typeof clientProjects.$inferSelect
export type ClientMilestone = typeof clientMilestones.$inferSelect
export type ClientInvoice = typeof clientInvoices.$inferSelect
export type ClientFile = typeof clientFiles.$inferSelect
