import type { Salaire } from '@/models/Salaire'
import type { User } from '@/models/User'

/**
 * Briques de calcul RÉUTILISABLES sur les salaires.
 *
 * Fonctions pures (pas de state, pas de store) partagées par tous les
 * dashboards (par genre, par mois, …). Le but : ne PAS réécrire `sumSalaire`
 * ou « les salaires d'un user » dans chaque composable spécifique.
 *
 * Chaque dashboard ajoute seulement SON filtre propre (par genre, par mois) et
 * réutilise ces briques pour le reste.
 */

/** Somme des montants (`amount`) d'une liste de salaires. */
export function sumSalaire(salaires: Salaire[]): number {
  return salaires.reduce((total, salaire) => total + salaire.montant, 0)
}

/** Salaires appartenant à l'utilisateur donné, dans la liste fournie. */
export function salairesByUser(salaires: Salaire[], idUser: number): Salaire[] {
  return salaires.filter((salaire) => salaire.salarieId === idUser)
}

/** Ids des utilisateurs présents dans une liste de salaires (sans doublon). */
export function userIdsInSalaires(salaires: Salaire[]): number[] {
  return [...new Set(salaires.map((salaire) => salaire.salarieId))]
}

/** Utilisateurs présents dans une liste de salaires (jointure sur l'id). */
export function usersInSalaires(salaires: Salaire[], users: User[]): User[] {
  const ids = new Set(userIdsInSalaires(salaires))
  return users.filter((user) => ids.has(user.id))
}
