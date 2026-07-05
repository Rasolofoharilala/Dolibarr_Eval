/**
 * VIEWMODEL — sous-tableau « Paiements d'un salaire » (src/pages/FO/Payement.vue).
 *
 * Colonnes affichées : id, date de paiement, méthode de paiement, montant.
 *
 * Règle : si une autre page a besoin d'autres colonnes, on ne modifie PAS ce
 * viewmodel — on en crée un nouveau + son mapper.
 */
export type PaymentListItem = {
  id: number
  datePaiement: string
  methodePaiement: string
  montant: number
}
