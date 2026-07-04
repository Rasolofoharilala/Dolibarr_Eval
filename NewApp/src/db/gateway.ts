// gateway.ts — accès CRUD aux jours fériés en base SQLite.
import { db } from './connection'
import {
  INSERT_JOUR_FERIE,
  SELECT_ALL_JOURS_FERIES,
  SELECT_JOUR_FERIE_BY_ID,
  UPDATE_JOUR_FERIE,
  DELETE_JOUR_FERIE,
} from './queries'

// Forme d'une ligne telle que stockée / renvoyée par SQLite.
export type JourFerieRow = {
  id: number
  libelle: string
  date_debut: string
  date_fin: string
  remunere: number
  date_creation: string
}

export type JourFerieInput = {
  libelle: string
  dateDebut: string
  dateFin: string
  remunere: number
}

export function getAllJoursFeries(): JourFerieRow[] {
  return db.prepare(SELECT_ALL_JOURS_FERIES).all() as JourFerieRow[]
}

export function getJourFerieById(id: number): JourFerieRow | undefined {
  return db.prepare(SELECT_JOUR_FERIE_BY_ID).get(id) as JourFerieRow | undefined
}

export function createJourFerie(input: JourFerieInput): JourFerieRow {
  const result = db
    .prepare(INSERT_JOUR_FERIE)
    .run(input.libelle, input.dateDebut, input.dateFin, input.remunere ? 1 : 0)

  return getJourFerieById(Number(result.lastInsertRowid))!
}

export function updateJourFerie(id: number, input: JourFerieInput): JourFerieRow | undefined {
  db.prepare(UPDATE_JOUR_FERIE).run(
    input.libelle,
    input.dateDebut,
    input.dateFin,
    input.remunere ? 1 : 0,
    id
  )

  return getJourFerieById(id)
}

export function deleteJourFerie(id: number): boolean {
  const result = db.prepare(DELETE_JOUR_FERIE).run(id)
  return result.changes > 0
}
