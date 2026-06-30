import { db } from './connection'

function columnExists(tableName: string, columnName: string): boolean {
  const columns = db.prepare(`PRAGMA table_info(${tableName})`).all() as Array<{
    name: string
  }>

  return columns.some((column) => column.name === columnName)
}

export function runMigrations() {
  if (!columnExists('ticket_reopen_costs', 'reason')) {
    db.exec(`
      ALTER TABLE ticket_reopen_costs
      ADD COLUMN reason TEXT;
    `)
  }
}
