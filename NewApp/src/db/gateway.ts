// gateway.ts — accès CRUD aux jours fériés en base SQLite.
import { db } from './connection'
import {
  INSERT_JOUR_FERIE,
  SELECT_ALL_JOURS_FERIES,
  SELECT_JOUR_FERIE_BY_ID,
  UPDATE_JOUR_FERIE,
  DELETE_JOUR_FERIE,
  DELETE_ALL_JOURS_FERIES,
  RESET_SEQUENCES,
  SELECT_JOUR_FERIE_BY_MOIS_ANNEE,
} from './queries'

// Forme d'une ligne telle que stockée / renvoyée par SQLite.
export type JourFerieRow = {
  id: number
  libelle: string
  date: string
  date_debut: string
  date_fin: string
  date_creation: string
}

// Un jour férié est une DATE UNIQUE (`date`). `dateDebut`/`dateFin` restent
// facultatifs pour la compatibilité avec l'ancien formulaire ; à défaut, ils
// retombent sur `date`.
export type JourFerieInput = {
  libelle: string
  date: string
  dateDebut?: string
  dateFin?: string
}

export function getAllJoursFeries(): JourFerieRow[] {
  return db.prepare(SELECT_ALL_JOURS_FERIES).all() as JourFerieRow[]
}

export function getJourFerieById(id: number): JourFerieRow | undefined {
  return db.prepare(SELECT_JOUR_FERIE_BY_ID).get(id) as JourFerieRow | undefined
}

/**
 * Jours fériés d'un mois/année donné. Le SQL filtre sur le mois et l'année de
 * la colonne `date` (deux paramètres `'MM'` et `'YYYY'`).
 */
export function getJoursFeriesByMoisAnnee(mois: string, annee: string): JourFerieRow[] {
  return db.prepare(SELECT_JOUR_FERIE_BY_MOIS_ANNEE).all(mois, annee) as JourFerieRow[]
}

export function createJourFerie(input: JourFerieInput): JourFerieRow {
  const result = db
    .prepare(INSERT_JOUR_FERIE)
    .run(input.libelle, input.date, input.dateDebut ?? input.date, input.dateFin ?? input.date)

  return getJourFerieById(Number(result.lastInsertRowid))!
}

export function updateJourFerie(id: number, input: JourFerieInput): JourFerieRow | undefined {
  db.prepare(UPDATE_JOUR_FERIE).run(
    input.libelle,
    input.date,
    input.dateDebut ?? input.date,
    input.dateFin ?? input.date,
    id,
  )

  return getJourFerieById(id)
}

export function deleteJourFerie(id: number): boolean {
  const result = db.prepare(DELETE_JOUR_FERIE).run(id)
  return result.changes > 0
}

// Nombre de lignes supprimées par table lors d'une réinitialisation.
export type ResetResult = {
  joursFeries: number
}

// Vide toutes les tables gérées par l'application (structure conservée) et
// remet les compteurs AUTOINCREMENT à zéro. L'ensemble s'exécute dans une
// transaction : soit tout est vidé, soit rien (aucun état intermédiaire).
export function resetDatabase(): ResetResult {
  const run = db.transaction((): ResetResult => {
    const joursFeries = db.prepare(DELETE_ALL_JOURS_FERIES).run().changes
    db.prepare(RESET_SEQUENCES).run()

    return { joursFeries }
  })

  return run()
}
