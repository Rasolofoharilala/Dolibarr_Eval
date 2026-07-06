import { mapApiJourFerieToJourFerie, mapJourFerieFormToPayload } from '@/mappers/JourFerieMapper'
import type { ApiJourFerie } from '@/types/ApiJourFerie'
import type { JourFerie, JourFerieForm } from '@/models/JourFerie'

/**
 * Service jours fériés (API locale Node + SQLite).
 *
 * Le CRUD complet : liste, création, mise à jour, suppression. Chaque getter
 * applique le mapper pour renvoyer des `JourFerie` (model).
 */

const API_URL = import.meta.env.VITE_LOCAL_API_URL
const ENDPOINT = '/jours-feries'

function baseUrl(): string {
  if (!API_URL) {
    throw new Error('Configuration API locale manquante (VITE_LOCAL_API_URL)')
  }
  return `${API_URL}${ENDPOINT}`
}

/** GET /jours-feries → liste des jours fériés (model). */
export async function getJoursFeries(): Promise<JourFerie[]> {
  const response = await fetch(baseUrl(), { headers: { Accept: 'application/json' } })

  if (!response.ok) {
    throw new Error(`Erreur API : ${response.status}`)
  }

  const data: ApiJourFerie[] = await response.json()
  return data.map(mapApiJourFerieToJourFerie)
}

/**
 * GET /jours-feries?mois=MM&annee=YYYY → jours fériés d'un mois donné.
 *
 * @param moisAnnee Valeur d'un `<input type="month">` au format `YYYY-MM`.
 */
export async function getJoursFeriesByDate(moisAnnee: string): Promise<JourFerie[]> {
  const [annee, mois] = moisAnnee.split('-')
  if (!annee || !mois) {
    return []
  }

  const url = `${baseUrl()}?mois=${mois}&annee=${annee}`
  const response = await fetch(url, { headers: { Accept: 'application/json' } })

  if (!response.ok) {
    throw new Error(`Erreur API : ${response.status}`)
  }

  const data: ApiJourFerie[] = await response.json()
  return data.map(mapApiJourFerieToJourFerie)
}

/** POST /jours-feries → crée un jour férié. */
export async function createJourFerie(form: JourFerieForm): Promise<JourFerie> {
  const response = await fetch(baseUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(mapJourFerieFormToPayload(form)),
  })

  if (!response.ok) {
    throw new Error(`Erreur API : ${response.status}`)
  }

  return mapApiJourFerieToJourFerie(await response.json())
}

/** PUT /jours-feries/:id → met à jour un jour férié. */
export async function updateJourFerie(id: number, form: JourFerieForm): Promise<JourFerie> {
  const response = await fetch(`${baseUrl()}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(mapJourFerieFormToPayload(form)),
  })

  if (!response.ok) {
    throw new Error(`Erreur API : ${response.status}`)
  }

  return mapApiJourFerieToJourFerie(await response.json())
}

/** DELETE /jours-feries/:id → supprime un jour férié. */
export async function deleteJourFerie(id: number): Promise<void> {
  const response = await fetch(`${baseUrl()}/${id}`, { method: 'DELETE' })

  if (!response.ok) {
    throw new Error(`Erreur API : ${response.status}`)
  }
}
