/**
 * VIEWMODEL — sous-tableau « Paiements d'un salaire » (src/pages/FO/Payement.vue).
 *
 * Colonnes affichées : id, date de paiement, méthode de paiement, montant.
 * `typePaiementId` n'est pas affiché : il sert à préremplir le <select> du type
 * lors de l'édition en ligne d'un paiement.
 *
 * Règle : si une autre page a besoin d'autres colonnes, on ne modifie PAS ce
 * viewmodel — on en crée un nouveau + son mapper.
 */
export type PaymentListItem = {
  id: number
  datePaiement: string
  methodePaiement: string
  montant: number
  typePaiementId: string
}
