import { defineStore } from 'pinia'
import { ref } from 'vue'

import {
  getPayments,
  createPayment as createPaymentApi,
  deletePayment as deletePaymentApi,
} from '@/services/paymentService'
import type { Payment } from '@/models/Payment'
import type { PaymentFormPayload } from '@/view-models/PaymentFormPayload'

/**
 * Store paiements de salaire.
 *
 * Charge une seule fois TOUS les paiements (`GET /salaries/payments`) et les
 * expose. Le regroupement par salaire est fait par le composable `usePayments`
 * à partir de cette liste (aucun appel par salaire).
 */
export const usePaymentStore = defineStore('payment', () => {
  const payments = ref<Payment[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const saving = ref(false)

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
   * Ajoute un paiement (POST) puis recharge la liste.
   *
   * Logique d'ÉCRITURE : elle vit dans le store, à côté des données qu'elle
   * modifie. Renvoie `true` en cas de succès pour que la page sache si elle
   * peut réinitialiser le formulaire.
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

  /**
   * Supprime (annule) un paiement puis recharge la liste.
   *
   * Renvoie `true` en cas de succès. Réutilise `saving` comme drapeau
   * d'opération en cours (les boutons se désactivent pendant l'appel).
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
    loadPayments,
    createPayment,
    deletePayment,
  }
})
