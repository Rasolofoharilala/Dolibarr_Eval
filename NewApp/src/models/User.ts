/**
 * Model métier GLOBAL d'un utilisateur Dolibarr.
 *
 * Contrairement au type brut `DolibarrUser` (src/types/DolibarrUser.ts), ce
 * model ne contient que les champs utiles au projet, avec des noms clairs et
 * des types déjà normalisés (nombres castés, booléens, etc.).
 *
 * Le `User` est la source de vérité côté métier. Les pages consomment en
 * général un VIEWMODEL dérivé (voir plus bas) plutôt que le model complet :
 * un viewmodel est lié à une page (mais peut être réutilisé par d'autres).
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

/**
 * VIEWMODEL — page « Liste des salariés » (src/pages/FO/ListeSalariee.vue).
 *
 * Sous-ensemble affiché dans le tableau. Réutilisable par toute page qui a
 * besoin d'une ligne d'utilisateur compacte.
 */
export type UserListItem = {
  id: number
  nom: string
  genre: string
  identifiant: string
  heureTravailSemaine: number
}

/**
 * VIEWMODEL — option de sélecteur (dropdown), ex. page Salaire.
 *
 * Permet de choisir un utilisateur/salarié dans un `<select>`.
 */
export type UserOption = {
  id: number
  libelle: string
}
