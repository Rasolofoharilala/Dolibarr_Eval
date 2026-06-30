import { createTables } from './schema'
import { runMigrations } from './migrations'

createTables()
runMigrations()

console.log('Base SQLite prête.')
