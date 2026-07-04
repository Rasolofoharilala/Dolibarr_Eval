/**
 * VIEWMODEL de formulaire — création d'un salaire (src/pages/FO/Salaire.vue).
 *
 * Représente les champs saisis par l'utilisateur dans le formulaire. C'est un
 * viewmodel « entrant » : il sera mappé vers le payload Dolibarr POST par
 * `mapSalaireFormToDolibarrPayload` (SalaireMapper).
 */
export type SalaireFormPayload = {
  salarie: string
  libelle: string
  dateDebut: string
  dateFin: string
  montant: string
  commentaires: string
}
