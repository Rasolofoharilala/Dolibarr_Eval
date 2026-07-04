/**
 * Model métier GLOBAL d'un utilisateur Dolibarr.
 *
 * Contrairement au type brut `DolibarrUser` (src/types/DolibarrUser.ts), ce
 * model ne contient que les champs utiles au projet, avec des noms clairs et
 * des types déjà normalisés (nombres castés, booléens, etc.).
 *
 * Le `User` est la source de vérité côté métier. Les pages consomment en
 * général un VIEWMODEL dérivé (src/view-models/) plutôt que le model complet :
 * un viewmodel est lié à une page/à un jeu de colonnes (mais peut être
 * réutilisé par d'autres).
 */
export type User = {
  id: number
  ref: string
  refEmploye: string

  login: string
  nom: string
  prenom: string
  nomComplet: string
  genre: string
  civilite: string

  estEmploye: boolean
  estAdmin: boolean
  poste: string
  actif: boolean

  email: string
  emailPersonnel: string
  telephoneBureau: string
  telephoneMobile: string

  adresse: string
  codePostal: string
  ville: string

  salaire: number
  salaireExtra: number
  heureTravailSemaine: number
  dateEmbauche: string
  dateFinEmbauche: string

  fkUser: number | null
}
