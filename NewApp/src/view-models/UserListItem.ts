/**
 * VIEWMODEL — page « Liste des salariés » (src/pages/FO/ListeSalariee.vue).
 *
 * Un viewmodel = la forme EXACTE dont une page/tableau a besoin (ses colonnes).
 * Ici : les colonnes affichées dans le tableau de la liste.
 *
 * Règle : si une AUTRE page a besoin d'autres colonnes, on ne modifie PAS ce
 * viewmodel (des pages en dépendent). On en crée un nouveau + son mapper.
 * Voir `UserListItemDetailed` pour un exemple.
 */
export type UserListItem = {
  id: number
  nom: string
  genre: string
  identifiant: string
  heureTravailSemaine: number
}
