/**
 * VIEWMODEL — page « Salaire par genre » (src/pages/BO/SalaireGenre.vue).
 *
 * Une ligne croise un utilisateur (users) avec la somme de ses salaires
 * (salaries) :
 * - `salaireGRH`         : le salaire inscrit dans /users (colonne `salary`).
 * - `salaireAmountTotal` : somme des `amount` de la personne dans /salaries.
 */
export type SalaireGenreRow = {
  idUser: number
  gender: string
  nom: string
  prenom: string
  salaireGRH: number
  salaireAmountTotal: number
}
