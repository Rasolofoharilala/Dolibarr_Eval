// Migrations appliquées au démarrage du serveur (après createTables()).
//
// Une migration fait évoluer le schéma d'une table DÉJÀ créée (ajout de
// colonne, index, etc.) sans détruire les données existantes. Contrairement à
// createTables() qui ne s'exécute qu'une fois sur une base vierge, ces
// migrations tournent à CHAQUE démarrage : elles doivent donc être
// IDEMPOTENTES (ré-exécutables sans erreur ni double effet).
import { db } from './connection'

function columnExists(table: string, column: string): boolean {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]
  return cols.some((c) => c.name === column)
}

export function runMigrations() {
  // --- jours_feries : passage de l'intervalle (date_debut/date_fin) à une DATE
  // unique (`date`). On ajoute la colonne si absente, puis on initialise sa
  // valeur à partir de `date_debut` pour les lignes existantes qui ne l'ont pas
  // encore. Idempotent : relançable sans double effet.
  if (!columnExists('jours_feries', 'date')) {
    db.exec(`ALTER TABLE jours_feries ADD COLUMN date TEXT`)
  }
  db.exec(`
    UPDATE jours_feries
    SET date = date_debut
    WHERE date IS NULL OR date = ''
  `)
}
