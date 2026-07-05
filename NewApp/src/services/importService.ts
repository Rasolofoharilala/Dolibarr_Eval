import type { EmployeImport } from '@/models/Import'

/**
 * Service d'import (fichiers CSV + images → Dolibarr).
 *
 * Les fichiers sont choisis par l'utilisateur via des <input type="file"> : ils
 * arrivent donc sous forme d'objets `File` (navigateur), lus ici avec l'API
 * File. Aucun accès disque serveur.
 *
 * Côté écriture, on utilise l'API DOLIBARR (VITE_DOLIBARR_API_URL) pour créer
 * les users et téléverser les photos. Les salaires/paiements réutilisent
 * `salaireService.createSalaire` et `paymentService.createPayment`.
 *
 * L'orchestration (ordre, logs, correspondance ref_employe → id Dolibarr) vit
 * dans le store `importStore`.
 */

const DOLIBARR_API_URL = import.meta.env.VITE_DOLIBARR_API_URL
const DOLIBARR_API_KEY = import.meta.env.VITE_DOLIBARR_API_KEY

function requireDolibarr(): { url: string; key: string } {
  if (!DOLIBARR_API_URL || !DOLIBARR_API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }
  return { url: DOLIBARR_API_URL, key: DOLIBARR_API_KEY }
}

// ── Lecture des fichiers choisis par l'utilisateur (API File navigateur) ──────

/** Lit un fichier texte (CSV) choisi via input. */
export function readTextFile(file: File): Promise<string> {
  return file.text()
}

/** Image (File) → base64, format attendu par POST /documents/upload. */
export async function fileToBase64(file: File): Promise<string> {
  const buffer = await file.arrayBuffer()

  // Conversion par blocs : String.fromCharCode(...tout) dépasse la limite
  // d'arguments sur des images de plusieurs centaines de Ko.
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const CHUNK = 8192
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK))
  }
  return btoa(binary)
}

// ── Création côté Dolibarr ───────────────────────────────────────────────────

/** genre CSV → valeur `gender` Dolibarr. */
function genreToGender(genre: string): string {
  if (genre === 'homme') {
    return 'man'
  }
  if (genre === 'femme') {
    return 'woman'
  }
  return ''
}

/**
 * Correspondance login → id des users Dolibarr existants.
 *
 * Sert à rendre l'import re-jouable : si un login du CSV existe déjà, on
 * réutilise son id au lieu de tenter une création (qui échouerait, le login
 * étant unique).
 */
export async function getUsersLoginMap(): Promise<Map<string, number>> {
  const { url, key } = requireDolibarr()

  const response = await fetch(`${url}/users?limit=1000`, {
    headers: { Accept: 'application/json', DOLAPIKEY: key },
  })
  if (response.status === 404) {
    return new Map()
  }
  if (!response.ok) {
    throw new Error(`Erreur API Dolibarr (GET /users) : ${response.status}`)
  }

  const data = await response.json()
  const users: Array<{ id: string | number; login: string | null }> = Array.isArray(data)
    ? data
    : [data]

  const map = new Map<string, number>()
  for (const user of users) {
    if (user.login) {
      map.set(user.login, Number(user.id))
    }
  }
  return map
}

/** Crée un user Dolibarr depuis un employé importé. Renvoie l'id créé. */
export async function createUser(employe: EmployeImport): Promise<number> {
  const { url, key } = requireDolibarr()

  const body = {
    login: employe.identifiant,
    password: employe.mdp,
    lastname: employe.nom,
    gender: genreToGender(employe.genre),
    weeklyhours: employe.heuresSemaine,
    job: employe.poste,
    // Conserve la référence du CSV : permet de retrouver la correspondance
    // ref_employe ↔ user Dolibarr après coup.
    ref_employee: String(employe.refEmploye),
    statut: 1,
    employee: 1,
  }

  const response = await fetch(`${url}/users`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', DOLAPIKEY: key },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`Erreur création user ${employe.identifiant} : ${response.status} ${detail}`)
  }

  return Number(await response.json())
}

/**
 * Téléverse la photo d'un user puis la déclare comme photo de profil.
 *
 * Convention Dolibarr : les photos vivent dans documents/users/{id}/photos/ et
 * le champ `photo` du user porte le nom du fichier.
 *
 * NB : on passe par `subdir: "{id}/photos"` SANS `ref` — la branche `ref` de
 * POST /documents/upload ne gère pas modulepart=user sur cette version
 * (« Modulepart user not implemented yet »), la branche `subdir` si (vérifié).
 */
export async function uploadUserPhoto(
  userId: number,
  filename: string,
  base64Content: string,
): Promise<void> {
  const { url, key } = requireDolibarr()

  const uploadResponse = await fetch(`${url}/documents/upload`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', DOLAPIKEY: key },
    body: JSON.stringify({
      filename,
      modulepart: 'user',
      subdir: `${userId}/photos`,
      filecontent: base64Content,
      fileencoding: 'base64',
      overwriteifexists: 1,
    }),
  })

  if (!uploadResponse.ok) {
    const detail = await uploadResponse.text().catch(() => '')
    throw new Error(`Erreur upload photo user ${userId} : ${uploadResponse.status} ${detail}`)
  }

  // Déclare le fichier comme photo de profil du user.
  const putResponse = await fetch(`${url}/users/${userId}`, {
    method: 'PUT',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', DOLAPIKEY: key },
    body: JSON.stringify({ photo: filename }),
  })

  if (!putResponse.ok) {
    const detail = await putResponse.text().catch(() => '')
    throw new Error(`Erreur association photo user ${userId} : ${putResponse.status} ${detail}`)
  }
}
