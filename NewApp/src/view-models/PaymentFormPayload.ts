/**
 * VIEWMODEL de formulaire — ajout d'un paiement de salaire
 * (src/pages/FO/Payement.vue).
 *
 * Représente les champs saisis par l'utilisateur pour régler (tout ou partie
 * d')un salaire. C'est un viewmodel « entrant » : il sera mappé vers le payload
 * Dolibarr POST /salaries/{id}/payments par `mapPaymentFormToDolibarrPayload`
 * (PaymentMapper).
 */
export type PaymentFormPayload = {
  /** ID de la fiche salaire à payer. */
  salaireId: number
  /** ID du type de paiement Dolibarr (2=VIR, 4=LIQ, 6=CB, 7=CHQ…). */
  typePaiement: string
  /** Date du paiement au format input date (AAAA-MM-JJ). */
  datePaiement: string
  /** Montant à régler. */
  montant: string
}
