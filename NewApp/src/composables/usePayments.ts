import { type Ref } from 'vue'

import type { Payment } from '@/models/Payment'
import type { PaymentListItem } from '@/view-models/PaymentListItem'
import { mapPaymentToListItem } from '@/mappers/PaymentMapper'
import {
  calculeDejaPaye,
  getStatutSalaire,
  EPSILON,
  type StatutPaiement,
} from '@/utils/statutSalaire'

// Ré-exporté pour ne pas casser les imports existants (`import { StatutPaiement }
// from '@/composables/usePayments'`). La définition vit désormais dans l'utilitaire.
export type { StatutPaiement }

/**
 * Composable PARAMÉTRÉ — logique métier des paiements de salaire.
 *
 * On lui DONNE les paiements déjà chargés (`payments`) au lieu qu'il aille les
 * chercher : il travaille EN MÉMOIRE et ne rappelle jamais l'API. Le chargement
 * / loading / error restent la responsabilité du store (géré par la page).
 *
 * Le CALCUL du statut (déjà payé, reste à payer, état) n'est PAS refait ici :
 * il est délégué à la source unique `@/utils/statutSalaire` (`getStatutSalaire`),
 * pour que toutes les pages affichent exactement le même statut.
 *
 * @param payments Référence réactive vers la liste des `Payment`.
 */
export function usePayments(payments: Ref<Payment[]>) {
  /** Paiements rattachés à un salaire donné (via `fk_salary` → `salaireId`). */
  function getPaymentsByIdSalary(idSalaire: number): Payment[] {
    return payments.value.filter((payment) => payment.salaireId === idSalaire)
  }

  /** Somme des montants déjà payés pour un salaire. */
  function sumPayementDejaPayer(idSalaire: number): number {
    return calculeDejaPaye(payments.value, idSalaire)
  }

  /** Reste à payer = montant du salaire − déjà payé. */
  function resteAPayerSalaire(idSalaire: number, montantSalaire: number): number {
    return getStatutSalaire(payments.value, idSalaire, montantSalaire).resteAPayer
  }

  /** Le salaire est-il entièrement payé ? (statut `paye`). */
  function verifEstPayer(idSalaire: number, montantSalaire: number): boolean {
    return getStatutSalaire(payments.value, idSalaire, montantSalaire).statut === 'paye'
  }

  /** Statut de paiement à 3 états (délégué à la source unique). */
  function statutPaiement(idSalaire: number, montantSalaire: number): StatutPaiement {
    return getStatutSalaire(payments.value, idSalaire, montantSalaire).statut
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

// Ré-export de la tolérance pour les rares appelants qui l'importaient d'ici.
export { EPSILON }
