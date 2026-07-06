import { db } from './connection'

export function createTables() {
  // Jours fériés : id, libellé, date début, date fin, date création.
  db.exec(`
    CREATE TABLE IF NOT EXISTS jours_feries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      libelle TEXT NOT NULL,
      date_debut TEXT NOT NULL,
      date_fin TEXT NOT NULL,
      date_creation TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `)
}
