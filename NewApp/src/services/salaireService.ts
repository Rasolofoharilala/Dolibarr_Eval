import {
  mapDolibarrSalaireToSalaire,
  mapSalaireFormToDolibarrPayload,
  mapSalaireFormToUpdatePayload,
} from '@/mappers/SalaireMapper'

import type { DolibarrSalaire } from '@/types/DolibarrSalaire'
import type { Salaire } from '@/models/Salaire'
import type { SalaireFormPayload } from '@/view-models/SalaireFormPayload'

/**
 * Service salaires (Dolibarr `/salaries`).
 *
 * `fetchDolibarrSalaires` = fetch GÉNÉRAL qui récupère la donnée BRUTE.
 * Le getter `getSalaires` applique le mapper et renvoie des `Salaire` (model) ;
 * c'est lui qui est appelé par le store. `createSalaire` gère la création.
 */

const API_URL = import.meta.env.VITE_DOLIBARR_API_URL
const API_KEY = import.meta.env.VITE_DOLIBARR_API_KEY

const SALAIRE_ENDPOINT = '/salaries'

/** Fetch général : renvoie la donnée brute Dolibarr, sans transformation. */
async function fetchDolibarrSalaires(): Promise<DolibarrSalaire[]> {
  if (!API_URL || !API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }

  const response = await fetch(
    `${API_URL}${SALAIRE_ENDPOINT}?sortfield=t.rowid&sortorder=ASC&limit=100`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        DOLAPIKEY: API_KEY,
      },
    },
  )

  if (!response.ok) {
    throw new Error(`Erreur API Dolibarr : ${response.status}`)
  }

  const data = await response.json()

  return Array.isArray(data) ? data : [data]
}

/** Getter : tous les salaires, mappés vers le model `Salaire`. */
export async function getSalaires(): Promise<Salaire[]> {
  const salaires = await fetchDolibarrSalaires()
  return salaires.map(mapDolibarrSalaireToSalaire)
}

/** READ unitaire : un salaire par id (GET /salaries/{id}), mappé vers le model. */
export async function getSalaireById(id: number): Promise<Salaire> {
  if (!API_URL || !API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }

  const response = await fetch(`${API_URL}${SALAIRE_ENDPOINT}/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      DOLAPIKEY: API_KEY,
    },
  })

  if (!response.ok) {
    throw new Error(`Erreur API Dolibarr : ${response.status}`)
  }

  return mapDolibarrSalaireToSalaire(await response.json())
}

/** Crée un salaire à partir du viewmodel de formulaire. */
export async function createSalaire(payload: SalaireFormPayload): Promise<number> {
  if (!API_URL || !API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }

  const dolibarrPayload = mapSalaireFormToDolibarrPayload(payload)

  const response = await fetch(`${API_URL}${SALAIRE_ENDPOINT}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      DOLAPIKEY: API_KEY,
    },
    body: JSON.stringify(dolibarrPayload),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Erreur API Dolibarr : ${response.status} - ${errorText}`)
  }

  // Dolibarr renvoie l'id du salaire créé (utile pour y rattacher des paiements).
  return Number(await response.json())
}

/** Modifie un salaire existant (PUT /salaries/{id}) à partir du viewmodel de formulaire. */
export async function updateSalaire(id: number, payload: SalaireFormPayload): Promise<void> {
  if (!API_URL || !API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }

  const dolibarrPayload = mapSalaireFormToUpdatePayload(payload)

  const response = await fetch(`${API_URL}${SALAIRE_ENDPOINT}/${id}`, {
    method: 'PUT',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      DOLAPIKEY: API_KEY,
    },
    body: JSON.stringify(dolibarrPayload),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Erreur API Dolibarr : ${response.status} - ${errorText}`)
  }
}

/** Supprime un salaire (DELETE /salaries/{id}). */
export async function deleteSalaire(id: number): Promise<void> {
  if (!API_URL || !API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }

  const response = await fetch(`${API_URL}${SALAIRE_ENDPOINT}/${id}`, {
    method: 'DELETE',
    headers: {
      Accept: 'application/json',
      DOLAPIKEY: API_KEY,
    },
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Erreur API Dolibarr : ${response.status} - ${errorText}`)
  }
}
