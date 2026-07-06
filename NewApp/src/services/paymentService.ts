import {
  mapDolibarrPaymentToPayment,
  mapPaymentFormToDolibarrPayload,
  mapPaymentFormToUpdatePayload,
} from '@/mappers/PaymentMapper'
import type { DolibarrPayment } from '@/types/DolibarrPayment'
import type { Payment } from '@/models/Payment'
import type { PaymentFormPayload } from '@/view-models/PaymentFormPayload'

/**
 * Service paiements de salaire (Dolibarr `GET /salaries/payments`).
 *
 * `fetchDolibarrPayments` = fetch GÉNÉRAL qui récupère la donnée BRUTE.
 * Le getter `getPayments` applique le mapper et renvoie des `Payment` (model) ;
 * c'est lui qui est appelé par le store.
 *
 * On charge TOUS les paiements en un seul appel : le regroupement par salaire
 * (filtrer / sommer par `fk_salary`) se fait ensuite en mémoire (composable),
 * sans rappeler l'API pour chaque salaire.
 */

const API_URL = import.meta.env.VITE_DOLIBARR_API_URL
const API_KEY = import.meta.env.VITE_DOLIBARR_API_KEY

const SALARIES_ENDPOINT = '/salaries'
const PAYMENTS_ENDPOINT = `${SALARIES_ENDPOINT}/payments`

/** Fetch général : renvoie la donnée brute Dolibarr, sans transformation. */
async function fetchDolibarrPayments(): Promise<DolibarrPayment[]> {
  if (!API_URL || !API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }

  const response = await fetch(
    `${API_URL}${PAYMENTS_ENDPOINT}?sortfield=t.rowid&sortorder=ASC&limit=1000`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        DOLAPIKEY: API_KEY,
      },
    },
  )

  // Dolibarr renvoie 404 quand la liste est vide → aucun paiement.
  if (response.status === 404) {
    return []
  }
  if (!response.ok) {
    throw new Error(`Erreur API Dolibarr : ${response.status}`)
  }

  const data = await response.json()

  return Array.isArray(data) ? data : [data]
}

/** Getter : tous les paiements, mappés vers le model `Payment`. */
export async function getPayments(): Promise<Payment[]> {
  const payments = await fetchDolibarrPayments()
  return payments.map(mapDolibarrPaymentToPayment)
}

/**
 * READ unitaire : un paiement par id, mappé vers le model.
 *
 * ⚠️ Asymétrie Dolibarr : la LECTURE unitaire passe par
 * `GET /salaries/payments/{id}`, alors que l'update et le delete passent par
 * `/salaries/{id}/payments` (voir plus bas).
 */
export async function getPaymentById(paymentId: number): Promise<Payment> {
  if (!API_URL || !API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }

  const response = await fetch(`${API_URL}${PAYMENTS_ENDPOINT}/${paymentId}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      DOLAPIKEY: API_KEY,
    },
  })

  if (!response.ok) {
    throw new Error(`Erreur API Dolibarr : ${response.status}`)
  }

  return mapDolibarrPaymentToPayment(await response.json())
}

/**
 * Crée un paiement sur une fiche salaire (POST /salaries/{id}/payments).
 *
 * Renvoie l'id du paiement créé (Dolibarr renvoie l'id brut).
 */
export async function createPayment(form: PaymentFormPayload): Promise<number> {
  if (!API_URL || !API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }

  const body = mapPaymentFormToDolibarrPayload(form)

  const response = await fetch(`${API_URL}${SALARIES_ENDPOINT}/${form.salaireId}/payments`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      DOLAPIKEY: API_KEY,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Erreur API Dolibarr : ${response.status} - ${errorText}`)
  }

  return Number(await response.json())
}

/**
 * Modifie un paiement de salaire existant (PUT /salaries/{paymentId}/payments).
 *
 * Comme pour le DELETE, `{paymentId}` est l'id du PAIEMENT (le back-end fait
 * `PaymentSalary->fetch($id)` puis met à jour la fiche). On envoie le montant,
 * la date et le type de paiement.
 */
export async function updatePayment(
  paymentId: number,
  form: PaymentFormPayload,
): Promise<void> {
  if (!API_URL || !API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }

  const body = mapPaymentFormToUpdatePayload(form)

  const response = await fetch(`${API_URL}${SALARIES_ENDPOINT}/${paymentId}/payments`, {
    method: 'PUT',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      DOLAPIKEY: API_KEY,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Erreur API Dolibarr : ${response.status} - ${errorText}`)
  }
}

/**
 * Supprime (annule) un paiement de salaire.
 *
 * L'API Dolibarr expose `DELETE /salaries/{id}/payments` où `{id}` est l'id du
 * PAIEMENT (et non du salaire) : le back-end fait `PaymentSalary->fetch($id)`.
 */
export async function deletePayment(paymentId: number): Promise<void> {
  if (!API_URL || !API_KEY) {
    throw new Error('Configuration API Dolibarr manquante')
  }

  const response = await fetch(`${API_URL}${SALARIES_ENDPOINT}/${paymentId}/payments`, {
    method: 'DELETE',
    headers: {
      Accept: 'application/json',
      DOLAPIKEY: API_KEY,
    },
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Erreur API Dolibarr : ${response.status} - ${errorText}`)
  }
}
