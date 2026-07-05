/**
 * Service de réinitialisation Dolibarr.
 *
 * Appels HTTP BRUTS vers l'API Dolibarr (fetch + DOLAPIKEY), sur le même modèle
 * que `salaireService` / `userService`. Ce service ne fait PAS d'orchestration :
 * il expose, pour chaque ressource, un getter d'ids et un delete par id. La
 * boucle « GET ids → DELETE » est faite par le store.
 *
 * ── Pour ajouter une ressource à réinitialiser ──────────────────────────────
 * Ajouter UNE entrée dans `RESOURCES_A_VIDER` (au bon endroit dans l'ordre :
 * des enfants vers les parents, pour respecter les clés étrangères). Écrire au
 * besoin un `getXxxIds()` et un `deleteXxx(id)`. La boucle du store ne change
 * jamais.
 */

const API_URL = import.meta.env.VITE_DOLIBARR_API_URL
const API_KEY = import.meta.env.VITE_DOLIBARR_API_KEY

function requireConfig(): { url: string; key: string } {
  if (!API_URL || !API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }
  return { url: API_URL, key: API_KEY }
}

/** GET brut Dolibarr → JSON. Renvoie toujours un tableau (Dolibarr renvoie
 * parfois un objet seul, ou `[]`). */
async function dolibarrGet(path: string): Promise<unknown[]> {
  const { url, key } = requireConfig()

  const response = await fetch(`${url}${path}`, {
    method: 'GET',
    headers: { Accept: 'application/json', DOLAPIKEY: key },
  })

  // Dolibarr renvoie 404 quand une liste est vide → à traiter comme « aucun id ».
  if (response.status === 404) {
    return []
  }
  if (!response.ok) {
    throw new Error(`Erreur API Dolibarr (GET ${path}) : ${response.status}`)
  }

  const data = await response.json()
  return Array.isArray(data) ? data : [data]
}

/** DELETE brut Dolibarr sur un chemin donné. */
async function dolibarrDelete(path: string): Promise<void> {
  const { url, key } = requireConfig()

  const response = await fetch(`${url}${path}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json', DOLAPIKEY: key },
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`Erreur API Dolibarr (DELETE ${path}) : ${response.status} ${detail}`)
  }
}

/** Extrait un id numérique d'un objet Dolibarr (champ `id`, tolère `pid`). */
function extractId(obj: unknown): number | null {
  const record = obj as Record<string, unknown>
  const raw = record?.id ?? record?.pid ?? record?.rowid
  const id = Number(raw)
  return Number.isFinite(id) && id > 0 ? id : null
}

function extractIds(list: unknown[]): number[] {
  return list.map(extractId).filter((id): id is number => id !== null)
}

// ── Paiements de salaire ────────────────────────────────────────────────────
// GET /salaries/payments → liste des paiements ; DELETE via /salaries/{id}/payments.
async function getPaymentIds(): Promise<number[]> {
  return extractIds(await dolibarrGet('/salaries/payments'))
}

async function deletePayment(id: number): Promise<void> {
  await dolibarrDelete(`/salaries/${id}/payments`)
}

// ── Salaires ────────────────────────────────────────────────────────────────
async function getSalaireIds(): Promise<number[]> {
  return extractIds(await dolibarrGet('/salaries?limit=1000'))
}

async function deleteSalaire(id: number): Promise<void> {
  await dolibarrDelete(`/salaries/${id}`)
}

// ── Utilisateurs ──────────────────────────────────────────────────────────────
// On EXCLUT le compte courant (celui du token) et les comptes admin/système
// pour ne pas se verrouiller hors de Dolibarr.

/** Id de l'utilisateur courant (propriétaire du token), via GET /users/info. */
export async function getCurrentUserId(): Promise<number | null> {
  const [info] = await dolibarrGet('/users/info')
  return extractId(info)
}

async function getUserIds(): Promise<number[]> {
  const currentUserId = await getCurrentUserId()
  const users = await dolibarrGet('/users?limit=1000')

  return users
    .filter((u) => {
      const record = u as Record<string, unknown>
      const id = extractId(u)
      if (id === null) {
        return false
      }
      // Jamais le compte courant, ni un admin (comptes système Dolibarr).
      const isAdmin = String(record.admin ?? '') === '1'
      return id !== currentUserId && !isAdmin
    })
    .map((u) => extractId(u))
    .filter((id): id is number => id !== null)
}

async function deleteUser(id: number): Promise<void> {
  await dolibarrDelete(`/users/${id}`)
}

/** Une ressource à vider : son libellé, comment lister ses ids, comment en
 * supprimer un. */
export type ResourceReset = {
  nom: string
  getIds: () => Promise<number[]>
  remove: (id: number) => Promise<void>
}

/**
 * Ordre de réinitialisation — des ENFANTS vers les PARENTS (clés étrangères) :
 * paiements → salaires → utilisateurs. Pour ajouter une ressource, insérer une
 * entrée au bon endroit. C'est le SEUL fichier à toucher.
 */
export const RESOURCES_A_VIDER: ResourceReset[] = [
  { nom: 'paiements de salaire', getIds: getPaymentIds, remove: deletePayment },
  { nom: 'salaires', getIds: getSalaireIds, remove: deleteSalaire },
  { nom: 'utilisateurs', getIds: getUserIds, remove: deleteUser },
]
