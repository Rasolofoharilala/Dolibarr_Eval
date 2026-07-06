// queries.ts — requêtes SQL des jours fériés (CRUD).

export const INSERT_JOUR_FERIE = `
  INSERT INTO jours_feries (libelle, date, date_debut, date_fin)
  VALUES (?, ?, ?, ?)
`

export const SELECT_ALL_JOURS_FERIES = `
  SELECT id, libelle, date, date_debut, date_fin, date_creation
  FROM jours_feries
  ORDER BY date ASC
`

export const SELECT_JOUR_FERIE_BY_ID = `
  SELECT id, libelle, date, date_debut, date_fin, date_creation
  FROM jours_feries
  WHERE id = ?
`

export const UPDATE_JOUR_FERIE = `
  UPDATE jours_feries
  SET libelle = ?, date = ?, date_debut = ?, date_fin = ?
  WHERE id = ?
`

export const DELETE_JOUR_FERIE = `
  DELETE FROM jours_feries
  WHERE id = ?
`

export const SELECT_JOUR_FERIE_BY_MOIS_ANNEE = `
  SELECT id, libelle, date, date_debut, date_fin, date_creation
  FROM jours_feries
  WHERE strftime('%m', date) = ?
    AND strftime('%Y', date) = ?
  ORDER BY date ASC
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
