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

// Type definitions
export type Project = typeof projects.$inferSelect
export type NewProject = typeof projects.$inferInsert
export type ProjectImage = typeof projectImages.$inferSelect
export type NewProjectImage = typeof projectImages.$inferInsert
export type Image = typeof images.$inferSelect
export type NewImage = typeof images.$inferInsert
export type Booking = typeof bookings.$inferSelect
export type NewBooking = typeof bookings.$inferInsert
