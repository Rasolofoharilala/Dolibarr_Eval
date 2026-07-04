import type { UserListItem } from '@/view-models/UserListItem'

/**
 * VIEWMODEL — variante DÉTAILLÉE de la liste des utilisateurs.
 *
 * Exemple concret du scénario « on me demande d'ajouter des colonnes » :
 * une page A affiche déjà `UserListItem` (nom, genre, identifiant, heures).
 * On demande ensuite une page (ou une vue) avec EN PLUS email + poste.
 *
 * On ne touche pas à `UserListItem` (page A en dépend). On crée ce nouveau
 * viewmodel qui étend l'ancien, et son mapper dédié (`mapUserToListItemDetailed`).
 */
export type UserListItemDetailed = UserListItem & {
  email: string
  poste: string
}
