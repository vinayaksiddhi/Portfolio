import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })
dotenv.config()

import { migrate } from 'drizzle-orm/neon-http/migrator'
import { getDb } from './index'

async function runMigrate() {
  console.log('Applying Drizzle migrations to Neon PostgreSQL (HTTP driver)...')
  const db = getDb()
  await migrate(db, { migrationsFolder: './drizzle' })
  console.log('Migrations applied successfully.')
}

runMigrate().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
