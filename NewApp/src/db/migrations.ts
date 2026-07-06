// Migrations appliquées au démarrage du serveur (après createTables()).
//
// Une migration fait évoluer le schéma d'une table DÉJÀ créée (ajout de
// colonne, index, etc.) sans détruire les données existantes. Contrairement à
// createTables() qui ne s'exécute qu'une fois sur une base vierge, ces
// migrations tournent à CHAQUE démarrage : elles doivent donc être
// IDEMPOTENTES (ré-exécutables sans erreur ni double effet).

export function runMigrations() {
  // Ajouter ici les évolutions de schéma sur des tables existantes.
  //
  // --- EXEMPLE (désactivé) : ajout de la colonne `remunere` sur jours_feries.
  // Modèle d'une migration idempotente. SQLite n'a pas de « ADD COLUMN IF NOT
  // EXISTS » : on vérifie donc soi-même la présence de la colonne (via le
  // helper `columnExists` ci-dessous) avant de l'ajouter, pour que relancer le
  // serveur plusieurs fois ne pose aucun problème.
  //
  // Laissé commenté volontairement : `remunere` a été retirée du schéma, on ne
  // veut pas la réintroduire. Pour tester une vraie migration, décommenter le
  // bloc ci-dessous ET son import/helper.
  //
  // import { db } from './connection'   // (à remonter en haut du fichier)
  //
  // function columnExists(table: string, column: string): boolean {
  //   const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]
  //   return cols.some((c) => c.name === column)
  // }
  //
  // if (!columnExists('jours_feries', 'remunere')) {
  //   db.exec(`ALTER TABLE jours_feries ADD COLUMN remunere INTEGER NOT NULL DEFAULT 0`)
  // }
}
