// Migrations appliquées au démarrage du serveur (après createTables()).
//
// Une migration fait évoluer le schéma d'une table DÉJÀ créée (ajout de
// colonne, index, etc.) sans détruire les données existantes. Contrairement à
// createTables() qui ne s'exécute qu'une fois sur une base vierge, ces
// migrations tournent à CHAQUE démarrage : elles doivent donc être
// IDEMPOTENTES (ré-exécutables sans erreur ni double effet).
import { db } from './connection'

/** Vrai si la colonne existe déjà dans la table (SQLite n'a pas de
 *  « ADD COLUMN IF NOT EXISTS », on vérifie donc nous-mêmes). */
function columnExists(table: string, column: string): boolean {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]
  return cols.some((c) => c.name === column)
}

export function runMigrations() {
  // Ajouter ici les évolutions de schéma sur des tables existantes.

  // --- Exemple de migration : ajout de la colonne `remunere` sur jours_feries.
  // Idempotent : on n'ajoute la colonne que si elle n'existe pas déjà, donc
  // relancer le serveur plusieurs fois ne pose aucun problème.
  if (!columnExists('jours_feries', 'remunere')) {
    db.exec(`ALTER TABLE jours_feries ADD COLUMN remunere INTEGER NOT NULL DEFAULT 0`)
  }
}
