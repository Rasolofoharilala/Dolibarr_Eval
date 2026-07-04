/**
 * VIEWMODEL — tableau « Liste des salaires » (src/pages/FO/Salaire.vue).
 *
 * Colonnes affichées : id, libellé, salarié, montant, dates, statut.
 *
 * Règle : si une autre page a besoin d'autres colonnes, on ne modifie PAS ce
 * viewmodel — on en crée un nouveau + son mapper.
 */
export type SalaireListItem = {
  id: number
  libelle: string
  salarieId: number
  montant: number
  dateDebut: string
  dateFin: string
  estPaye: boolean
}
