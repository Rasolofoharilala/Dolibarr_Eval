/**
 * Model métier GLOBAL d'un paiement de salaire Dolibarr.
 *
 * Contrairement au type brut `DolibarrPayment` (src/types/DolibarrPayment.ts),
 * ce model ne contient que les champs utiles au projet, avec des noms clairs et
 * des types normalisés (nombres castés, dates au format input).
 *
 * `salaireId` (issu de `fk_salary`) est la clé qui permet de regrouper les
 * paiements par salaire.
 *
 * Les pages consomment en général un VIEWMODEL dérivé (src/view-models/)
 * plutôt que ce model complet.
 */
export type Payment = {
  id: number
  salaireId: number
  montant: number
  datePaiement: string
  methodePaiement: string
  /** ID du type de paiement Dolibarr (2=VIR, 4=LIQ, 6=CB, 7=CHQ…), pour l'édition. */
  typePaiementId: string
}
