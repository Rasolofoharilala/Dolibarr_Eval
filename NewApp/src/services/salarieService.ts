import { mapDolibarrUserToSalarie } from '@/mappers/SalarieMapper'
import type { Salarie } from '@/models/Salarie'

type DolibarrUserResponse = {
  employee?: number | string
}

const API_URL = import.meta.env.VITE_DOLIBARR_API_URL
const API_KEY = import.meta.env.VITE_DOLIBARR_API_KEY

export async function getSalaries(): Promise<Salarie[]> {
  if (!API_URL || !API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }

  const response = await fetch(
    `${API_URL}/users?sortfield=t.rowid&sortorder=ASC&limit=100`,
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

  const users = Array.isArray(data) ? data : [data]

  return users
    .filter((user: DolibarrUserResponse) => user.employee === '1' || user.employee === 1)
    .map(mapDolibarrUserToSalarie)
}
