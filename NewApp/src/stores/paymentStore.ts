import { defineStore } from 'pinia'
import { ref } from 'vue'

import {
  getPayments,
  getPaymentById,
  createPayment as createPaymentApi,
  updatePayment as updatePaymentApi,
  deletePayment as deletePaymentApi,
} from '@/services/paymentService'
import type { Payment } from '@/models/Payment'
import type { PaymentFormPayload } from '@/view-models/PaymentFormPayload'

/**
 * Store paiements de salaire — CRUD complet.
 *
 * Charge une seule fois TOUS les paiements (`GET /salaries/payments`) et les
 * expose ; le regroupement par salaire est fait par le composable `usePayments`
 * à partir de cette liste (aucun appel par salaire).
 *
 * Toute la logique d'ÉCRITURE vit ici, à côté des données qu'elle modifie, pour
 * la maintenabilité : les pages n'appellent que le store. Chaque écriture
 * recharge la liste puis renvoie `true`/`false`.
 *
 *  - READ   : `loadPayments` (liste), `fetchPayment` (un seul)
 *  - CREATE : `createPayment`
 *  - UPDATE : `updatePayment`
 *  - DELETE : `deletePayment`
 */
export const usePaymentStore = defineStore('payment', () => {
  const payments = ref<Payment[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const saving = ref(false)

  // ── READ ───────────────────────────────────────────────────────────────────

  /** Charge la liste complète des paiements. */
  async function loadPayments() {
    loading.value = true
    error.value = null

    try {
      payments.value = await getPayments()
    } catch (err) {
      error.value = 'Impossible de charger les paiements'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  /**
   * READ unitaire : renvoie un paiement par id (ou `null` en cas d'échec).
   * Ne modifie pas la liste.
   */
  async function fetchPayment(paymentId: number): Promise<Payment | null> {
    error.value = null

    try {
      return await getPaymentById(paymentId)
    } catch (err) {
      error.value = 'Impossible de charger le paiement'
      console.error(err)
      return null
    }
  }

  // ── CREATE ───────────────────────────────────────────────────────────────────

  /**
   * Ajoute un paiement (POST) puis recharge la liste. Renvoie `true` en cas de
   * succès pour que la page sache si elle peut réinitialiser le formulaire.
   */
  async function createPayment(form: PaymentFormPayload): Promise<boolean> {
    saving.value = true
    error.value = null

    try {
      await createPaymentApi(form)
      await loadPayments()
      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Impossible d’enregistrer le paiement'
      console.error(err)
      return false
    } finally {
      saving.value = false
    }
  }

  // ── UPDATE ───────────────────────────────────────────────────────────────────

  /**
   * Modifie un paiement existant (PUT) puis recharge la liste. `paymentId`
   * identifie le paiement, `form` porte les nouvelles valeurs (montant, date,
   * type). Renvoie `true` en cas de succès pour que la page ferme l'édition.
   */
  async function updatePayment(paymentId: number, form: PaymentFormPayload): Promise<boolean> {
    saving.value = true
    error.value = null

    try {
      await updatePaymentApi(paymentId, form)
      await loadPayments()
      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Impossible de modifier le paiement'
      console.error(err)
      return false
    } finally {
      saving.value = false
    }
  }

  // ── DELETE ───────────────────────────────────────────────────────────────────

  /**
   * Supprime (annule) un paiement (DELETE) puis recharge la liste. Renvoie
   * `true` en cas de succès. Réutilise `saving` comme drapeau d'opération en
   * cours (les boutons se désactivent pendant l'appel).
   */
  async function deletePayment(paymentId: number): Promise<boolean> {
    saving.value = true
    error.value = null

    try {
      await deletePaymentApi(paymentId)
      await loadPayments()
      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Impossible d’annuler le paiement'
      console.error(err)
      return false
    } finally {
      saving.value = false
    }
  }

  return {
    payments,
    loading,
    error,
    saving,
    // READ
    loadPayments,
    fetchPayment,
    // CREATE
    createPayment,
    // UPDATE
    updatePayment,
    // DELETE
    deletePayment,
  }
})
