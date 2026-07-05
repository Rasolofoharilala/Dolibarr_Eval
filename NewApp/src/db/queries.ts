// queries.ts — requêtes SQL des jours fériés (CRUD).

export const INSERT_JOUR_FERIE = `
  INSERT INTO jours_feries (libelle, date_debut, date_fin, remunere)
  VALUES (?, ?, ?, ?)
`

export const SELECT_ALL_JOURS_FERIES = `
  SELECT id, libelle, date_debut, date_fin, remunere, date_creation
  FROM jours_feries
  ORDER BY date_debut ASC
`

export const SELECT_JOUR_FERIE_BY_ID = `
  SELECT id, libelle, date_debut, date_fin, remunere, date_creation
  FROM jours_feries
  WHERE id = ?
`

export const UPDATE_JOUR_FERIE = `
  UPDATE jours_feries
  SET libelle = ?, date_debut = ?, date_fin = ?, remunere = ?
  WHERE id = ?
`

export const DELETE_JOUR_FERIE = `
  DELETE FROM jours_feries
  WHERE id = ?
`

// Réinitialisation — vide entièrement les tables gérées par l'application.
// La structure est conservée ; seules les lignes sont supprimées.
export const DELETE_ALL_JOURS_FERIES = `DELETE FROM jours_feries`

// Remet les compteurs AUTOINCREMENT à zéro pour ces tables (les prochains
// enregistrements repartiront de l'id 1).
export const RESET_SEQUENCES = `
  DELETE FROM sqlite_sequence
  WHERE name = 'jours_feries'
`
