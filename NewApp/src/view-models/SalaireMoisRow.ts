/**
 * VIEWMODEL — ligne du tableau des totaux, page « Salaire par mois »
 * (src/pages/BO/SalaireMois.vue).
 *
 * Un utilisateur concerné par le mois, avec son GRH et la somme de ses
 * `amount` pour CE mois.
 */
export type SalaireMoisRow = {
  idUser: number
  nom: string
  prenom: string
  salaireGRH: number
  salaireTotal: number
}
