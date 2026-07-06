import { db } from './connection'

export function createTables() {
  // Jours fériés : un jour férié est désormais une DATE UNIQUE (`date`), plus un
  // intervalle. Les colonnes date_debut / date_fin restent présentes pour la
  // compatibilité (anciennes données + ancien formulaire) mais `date` est la
  // référence pour la génération de salaire au jour.
  db.exec(`
    CREATE TABLE IF NOT EXISTS jours_feries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      libelle TEXT NOT NULL,
      date TEXT,
      date_debut TEXT NOT NULL,
      date_fin TEXT NOT NULL,
      date_creation TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `)
}
