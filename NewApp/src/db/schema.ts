import { db } from './connection'

export function createTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS ticket_reopen_costs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL,
      amount REAL NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `)

  // Jours fériés : id, libellé, date début, date fin, rémunéré (0/1), date création.
  db.exec(`
    CREATE TABLE IF NOT EXISTS jours_feries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      libelle TEXT NOT NULL,
      date_debut TEXT NOT NULL,
      date_fin TEXT NOT NULL,
      remunere INTEGER NOT NULL DEFAULT 0,
      date_creation TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `)
}
