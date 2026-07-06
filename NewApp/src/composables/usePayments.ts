import { type Ref } from 'vue'

import type { Payment } from '@/models/Payment'
import type { PaymentListItem } from '@/view-models/PaymentListItem'
import { mapPaymentToListItem } from '@/mappers/PaymentMapper'

/** Les trois états de paiement d'un salaire (comme Dolibarr). */
export type StatutPaiement = 'paye' | 'partiel' | 'non_paye'

// Tolérance pour absorber les arrondis flottants (ex: 999.9999998 vs 1000).
const EPSILON = 0.001

/**
 * Composable PARAMÉTRÉ — logique métier des paiements de salaire.
 *
 * On lui DONNE les paiements déjà chargés (`payments`) au lieu qu'il aille les
 * chercher : il travaille EN MÉMOIRE et ne rappelle jamais l'API. Le chargement
 * / loading / error restent la responsabilité du store (géré par la page).
 *
 * Les trois fonctions demandées :
 *  - `getPaymentsByIdSalary(id)` → paiements d'un salaire (filtre sur `fk_salary`)
 *  - `sumPayementDejaPayer(id)`  → somme des montants payés pour ce salaire
 *  - `resteAPayerSalaire(id, montant)` → montant du salaire − déjà payé
 *
 * @param payments Référence réactive vers la liste des `Payment`.
 */
export function usePayments(payments: Ref<Payment[]>) {
  /** Paiements rattachés à un salaire donné (via `fk_salary` → `salaireId`). */
  function getPaymentsByIdSalary(idSalaire: number): Payment[] {
    return payments.value.filter((payment) => payment.salaireId === idSalaire)
  }

  /** Somme des montants déjà payés pour un salaire (boucle sur les paiements). */
  function sumPayementDejaPayer(idSalaire: number): number {
    return getPaymentsByIdSalary(idSalaire).reduce((total, payment) => total + payment.montant, 0)
  }

  /**
   * Reste à payer = montant du salaire − déjà payé.
   *
   * Le montant du salaire est passé en argument (il vient de la liste des
   * salaires déjà chargée), pour ne pas refaire d'appel à /salaries ici.
   */
  function resteAPayerSalaire(idSalaire: number, montantSalaire: number): number {
    return montantSalaire - sumPayementDejaPayer(idSalaire)
  }

  /**
   * Le salaire est-il entièrement payé ?
   *
   * Confronte le déjà-réglé et le reste-à-payer au montant du salaire : renvoie
   * `true` dès que le reste à payer atteint (ou dépasse) 0, c.-à-d. que le
   * déjà-réglé couvre le montant. Une petite tolérance évite les faux négatifs
   * dus aux arrondis flottants (ex: 999.9999998 vs 1000).
   */
  function verifEstPayer(idSalaire: number, montantSalaire: number): boolean {
    const reste = resteAPayerSalaire(idSalaire, montantSalaire)
    return reste <= EPSILON
  }

  /**
   * Statut de paiement à 3 états, comme dans Dolibarr :
   *  - `paye`     : reste à payer = 0 (le déjà-réglé couvre le montant)
   *  - `partiel`  : un montant a été payé mais il reste à payer
   *  - `non_paye` : rien n'a encore été payé
   *
   * L'EPSILON absorbe les arrondis flottants pour éviter un faux « partiel ».
   */
  function statutPaiement(idSalaire: number, montantSalaire: number): StatutPaiement {
    const dejaPaye = sumPayementDejaPayer(idSalaire)
    const reste = resteAPayerSalaire(idSalaire, montantSalaire)

    if (reste <= EPSILON) {
      return 'paye'
    }
    if (dejaPaye > EPSILON) {
      return 'partiel'
    }
    return 'non_paye'
  }

  /** Viewmodels de ligne (sous-tableau des paiements d'un salaire). */
  function listItemsByIdSalary(idSalaire: number): PaymentListItem[] {
    return getPaymentsByIdSalary(idSalaire).map(mapPaymentToListItem)
  }

  return {
    getPaymentsByIdSalary,
    sumPayementDejaPayer,
    resteAPayerSalaire,
    verifEstPayer,
    statutPaiement,
    listItemsByIdSalary,
  }
}
