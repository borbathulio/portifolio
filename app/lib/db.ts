import { Pool } from 'pg'

// Reuse a single pool across hot reloads in development
const globalForDb = globalThis as unknown as { pgPool?: Pool }

export function getPool(): Pool | null {
  if (!process.env.DATABASE_URL) return null
  if (!globalForDb.pgPool) {
    globalForDb.pgPool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
  }
  return globalForDb.pgPool
}
