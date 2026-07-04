import type { DolibarrUser } from '@/types/DolibarrUser'
import type { User } from '@/models/User'
import type { UserListItem } from '@/view-models/UserListItem'
import type { UserListItemDetailed } from '@/view-models/UserListItemDetailed'
import type { UserOption } from '@/view-models/UserOption'

/**
 * Mapper des utilisateurs Dolibarr.
 *
 * Transforme la donnée BRUTE (`DolibarrUser`, miroir du retour /users) vers le
 * model métier `User` puis vers les viewmodels dérivés. C'est le seul endroit
 * qui connaît les noms de champs Dolibarr et leurs conversions de type.
 */

function toNumber(value: string | number | null | undefined): number {
  const parsed = Number(value ?? 0)
  return Number.isNaN(parsed) ? 0 : parsed
}

function toString(value: string | number | null | undefined): string {
  return value === null || value === undefined ? '' : String(value)
}

function isTruthyFlag(value: string | number | null | undefined): boolean {
  return value === '1' || value === 1
}

/** Donnée brute Dolibarr → model métier global. */
export function mapDolibarrUserToUser(user: DolibarrUser): User {
  const nom = toString(user.lastname)
  const prenom = toString(user.firstname)
  const nomComplet = toString(user.fullname) || [prenom, nom].filter(Boolean).join(' ')

  return {
    id: toNumber(user.id),
    ref: toString(user.ref),
    refEmploye: toString(user.ref_employee),

    login: toString(user.login),
    nom,
    prenom,
    nomComplet,
    genre: toString(user.gender),
    civilite: toString(user.civility_code),

    estEmploye: isTruthyFlag(user.employee),
    estAdmin: isTruthyFlag(user.admin),
    poste: toString(user.job),
    actif: isTruthyFlag(user.status ?? user.statut),

    email: toString(user.email),
    emailPersonnel: toString(user.personal_email),
    telephoneBureau: toString(user.office_phone),
    telephoneMobile: toString(user.user_mobile),

    adresse: toString(user.address),
    codePostal: toString(user.zip),
    ville: toString(user.town),

    salaire: toNumber(user.salary),
    salaireExtra: toNumber(user.salaryextra),
    heureTravailSemaine: toNumber(user.weeklyhours),
    dateEmbauche: toString(user.dateemployment),
    dateFinEmbauche: toString(user.dateemploymentend),

    fkUser: user.fk_user === null || user.fk_user === undefined ? null : toNumber(user.fk_user),
  }
}

/** Model métier → viewmodel de ligne de tableau (page Liste). */
export function mapUserToListItem(user: User): UserListItem {
  return {
    id: user.id,
    nom: user.nomComplet || user.nom,
    genre: user.genre,
    identifiant: user.login,
    heureTravailSemaine: user.heureTravailSemaine,
  }
}

/**
 * Model métier → viewmodel de ligne DÉTAILLÉE (mêmes colonnes que
 * `UserListItem`, plus email + poste). Nouveau besoin de colonnes = nouveau
 * viewmodel + ce mapper dédié, sans toucher `mapUserToListItem`.
 */
export function mapUserToListItemDetailed(user: User): UserListItemDetailed {
  return {
    ...mapUserToListItem(user),
    email: user.email,
    poste: user.poste,
  }
}

/** Model métier → viewmodel d'option de sélecteur (dropdown). */
export function mapUserToOption(user: User): UserOption {
  return {
    id: user.id,
    libelle: `${user.id} - ${user.nomComplet || user.nom}`,
  }
}

/** Raccourci : donnée brute → viewmodel de ligne, sans exposer le model. */
export function mapDolibarrUserToListItem(user: DolibarrUser): UserListItem {
  return mapUserToListItem(mapDolibarrUserToUser(user))
}
