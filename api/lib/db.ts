import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from '../../drizzle/schema.js'

let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null
let poolInstance: Pool | null = null

// Initialize database connection (Railway PostgreSQL via node-postgres pool)
export const getDb = () => {
  if (!dbInstance) {
    poolInstance = new Pool({
      connectionString: process.env.DATABASE_URL!,
    })
    // An idle client losing its connection (DB restart, network blip) must not
    // crash the whole server; the pool replaces the client on the next query.
    poolInstance.on('error', (err) => console.error('Postgres pool error:', err.message))
    dbInstance = drizzle(poolInstance, { schema })
  }
  return dbInstance
}

// Export db instance for direct use
export const db = getDb()

// Re-export schema for use in queries
export { schema }

// Type-safe query helper for projects with images
export type ProjectWithImages = schema.Project & {
  images: schema.ProjectImage[]
}
