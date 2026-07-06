import type { DolibarrPayment } from '@/types/DolibarrPayment'
import type { Payment } from '@/models/Payment'
import type { PaymentListItem } from '@/view-models/PaymentListItem'
import type { PaymentFormPayload } from '@/view-models/PaymentFormPayload'

/**
 * Mapper des paiements de salaire Dolibarr.
 *
 * Transforme la donnée BRUTE (`DolibarrPayment`, miroir du retour
 * /salaries/payments) vers le model métier `Payment`, puis vers le viewmodel de
 * ligne. Seul endroit qui connaît les noms de champs Dolibarr et leurs
 * conversions de type.
 */

/** Body attendu par Dolibarr POST /salaries/{id}/payments. */
type CreateDolibarrPaymentPayload = {
  // `paiementtype` est le champ OBLIGATOIRE contrôlé par la validation de l'API.
  paiementtype: number
  // …mais la classe PaymentSalary persiste le type via `fk_typepayment` : sans
  // ce doublon, la colonne fk_typepayment resterait à 0 (le champ paiementtype
  // n'est pas reporté par le back-end). On envoie donc les deux.
  fk_typepayment: number
  datepaye: number
  chid: number
  // `amounts` est indexé par ID de fiche salaire (chid) : Dolibarr boucle
  // dessus pour ventiler le paiement. Ici une seule entrée (un salaire).
  amounts: Record<string, string>
}

/**
 * Body attendu par Dolibarr PUT /salaries/{paymentId}/payments.
 *
 * L'update écrit directement les colonnes de la fiche de paiement (contrairement
 * à la création qui ventile via `amounts`/`chid`).
 */
type UpdateDolibarrPaymentPayload = {
  amount: string
  datepaye: number
  fk_typepayment: number
}

function dateInputToTimestamp(date: string): number {
  return Math.floor(new Date(`${date}T00:00:00`).getTime() / 1000)
}

function timestampToInputDate(timestamp: string | number | null | undefined): string {
  if (!timestamp) {
    return ''
  }

  const date = new Date(Number(timestamp) * 1000)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

/** Donnée brute Dolibarr → model métier global. */
export function mapDolibarrPaymentToPayment(payment: DolibarrPayment): Payment {
  return {
    id: Number(payment.id ?? 0),
    salaireId: Number(payment.fk_salary ?? 0),
    montant: Number(payment.amount ?? 0),
    datePaiement: timestampToInputDate(payment.datepaye ?? payment.datep),
    // Libellé lisible si présent (ex: "Credit card"), sinon le code (ex: "CB").
    methodePaiement: payment.type_label ?? payment.type_code ?? '',
    // ID du type (fk_typepayment), pour préremplir le <select> à l'édition.
    typePaiementId: String(payment.fk_typepayment ?? ''),
  }
}

/** Model métier → viewmodel de ligne (sous-tableau des paiements). */
export function mapPaymentToListItem(payment: Payment): PaymentListItem {
  return {
    id: payment.id,
    datePaiement: payment.datePaiement,
    methodePaiement: payment.methodePaiement,
    montant: payment.montant,
    typePaiementId: payment.typePaiementId,
  }
}

/** Viewmodel de formulaire → payload Dolibarr POST /salaries/{id}/payments. */
export function mapPaymentFormToDolibarrPayload(
  form: PaymentFormPayload,
): CreateDolibarrPaymentPayload {
  const typeId = Number(form.typePaiement)
  return {
    paiementtype: typeId,
    fk_typepayment: typeId,
    datepaye: dateInputToTimestamp(form.datePaiement),
    chid: form.salaireId,
    amounts: { [String(form.salaireId)]: form.montant },
  }
}

/** Viewmodel de formulaire → payload Dolibarr PUT /salaries/{paymentId}/payments. */
export function mapPaymentFormToUpdatePayload(
  form: PaymentFormPayload,
): UpdateDolibarrPaymentPayload {
  return {
    amount: form.montant,
    datepaye: dateInputToTimestamp(form.datePaiement),
    fk_typepayment: Number(form.typePaiement),
  }
}
