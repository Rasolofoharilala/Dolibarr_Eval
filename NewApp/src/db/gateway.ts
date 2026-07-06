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
  SELECT_JOUR_FERIE_BY_MOIS_ANNEE
} from './queries'

// Forme d'une ligne telle que stockée / renvoyée par SQLite.
export type JourFerieRow = {
  id: number
  libelle: string
  date_debut: string
  date_fin: string
  date_creation: string
}

export type JourFerieInput = {
  libelle: string
  dateDebut: string
  dateFin: string
}

export function getAllJoursFeries(): JourFerieRow[] {
  return db.prepare(SELECT_ALL_JOURS_FERIES).all() as JourFerieRow[]
}

export function getJourFerieById(id: number): JourFerieRow | undefined {
  return db.prepare(SELECT_JOUR_FERIE_BY_ID).get(id) as JourFerieRow | undefined
}

export function getJourFerieByDate(date: Date): JourFerieRow | undefined {
  return db.prepare(SELECT_JOUR_FERIE_BY_MOIS_ANNEE).get(date) as JourFerieRow | undefined
}

export function createJourFerie(input: JourFerieInput): JourFerieRow {
  const result = db.prepare(INSERT_JOUR_FERIE).run(input.libelle, input.dateDebut, input.dateFin)

  return getJourFerieById(Number(result.lastInsertRowid))!
}

export function updateJourFerie(id: number, input: JourFerieInput): JourFerieRow | undefined {
  db.prepare(UPDATE_JOUR_FERIE).run(input.libelle, input.dateDebut, input.dateFin, id)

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
