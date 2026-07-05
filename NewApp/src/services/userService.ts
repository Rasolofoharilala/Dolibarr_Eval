import { mapDolibarrUserToUser } from '@/mappers/UserMapper'
import type { DolibarrUser } from '@/types/DolibarrUser'
import type { User } from '@/models/User'

/**
 * Service utilisateurs (Dolibarr `GET /users`).
 *
 * `fetchDolibarrUsers` = fetch GÉNÉRAL qui récupère la donnée BRUTE.
 * Les getters (`getUsers`, `getEmployees`) appliquent le mapper pour renvoyer
 * des `User` (model). Ce sont eux qui sont appelés par les stores.
 */

const API_URL = import.meta.env.VITE_DOLIBARR_API_URL
const API_KEY = import.meta.env.VITE_DOLIBARR_API_KEY

const USERS_ENDPOINT = '/users'

/** Fetch général : renvoie la donnée brute Dolibarr, sans transformation. */
async function fetchDolibarrUsers(): Promise<DolibarrUser[]> {
  if (!API_URL || !API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }

  const response = await fetch(
    `${API_URL}${USERS_ENDPOINT}?sortfield=t.rowid&sortorder=ASC&limit=100`,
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

/** Getter : tous les utilisateurs, mappés vers le model `User`. */
export async function getUsers(): Promise<User[]> {
  const users = await fetchDolibarrUsers()
  return users.map(mapDolibarrUserToUser)
}

/** Getter : uniquement les employés (salariés), mappés vers le model `User`. */
export async function getEmployees(): Promise<User[]> {
  const users = await getUsers()
  return users.filter((user) => user.estEmploye)
}
