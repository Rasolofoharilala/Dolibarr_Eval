/**
 * Service de réinitialisation (API locale Node + SQLite).
 *
 * Vide toutes les tables gérées par l'application (les données sont effacées,
 * la structure des tables est conservée).
 */

const API_URL = import.meta.env.VITE_LOCAL_API_URL
const ENDPOINT = '/reinitialisation'

/** Nombre de lignes supprimées par table lors de la réinitialisation. */
export type ResultatReinitialisation = {
  joursFeries: number
}

function baseUrl(): string {
  if (!API_URL) {
    throw new Error('Configuration API locale manquante (VITE_LOCAL_API_URL)')
  }
  return `${API_URL}${ENDPOINT}`
}

/** POST /reinitialisation → vide les tables et renvoie le détail des suppressions. */
export async function reinitialiserBase(): Promise<ResultatReinitialisation> {
  const response = await fetch(baseUrl(), {
    method: 'POST',
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error(`Erreur API : ${response.status}`)
  }

  return response.json()
}
