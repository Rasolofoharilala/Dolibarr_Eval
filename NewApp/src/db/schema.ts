// schema.ts
import { db } from './connection'

export function createTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS ticket_costs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `)
}