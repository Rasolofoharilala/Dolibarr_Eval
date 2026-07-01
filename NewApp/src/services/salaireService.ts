import {
  mapDolibarrSalaireToSalaire,
  mapSalaireFormToDolibarrPayload,
  type DolibarrSalaireResponse,
  type SalaireFormPayload,
} from '@/mappers/SalaireMapper'

import type { Salaire } from '@/models/Salaire'

const API_URL = import.meta.env.VITE_DOLIBARR_API_URL
const API_KEY = import.meta.env.VITE_DOLIBARR_API_KEY

const SALAIRE_ENDPOINT = '/salaries'

export async function getSalaires(): Promise<Salaire[]> {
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
    }
  )

  if (!response.ok) {
    throw new Error(`Erreur API Dolibarr : ${response.status}`)
  }

  const data = await response.json()

  const salaires: DolibarrSalaireResponse[] = Array.isArray(data) ? data : [data]

  return salaires.map(mapDolibarrSalaireToSalaire)
}

export async function getSalaire(): Promise<Salaire[]> {
  return getSalaires()
}

export async function createSalaire(
  payload: SalaireFormPayload
): Promise<void> {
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
}