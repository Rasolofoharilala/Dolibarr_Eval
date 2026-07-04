import { defineStore } from 'pinia'
import { ref } from 'vue'

import { getSalaires, createSalaire as createSalaireApi } from '@/services/salaireService'
import type { Salaire } from '@/models/Salaire'
import type { SalaireFormPayload } from '@/view-models/SalaireFormPayload'

export const useSalaireStore = defineStore('salaire', () => {
  const salaires = ref<Salaire[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const saving = ref(false)

  async function loadSalaires() {
    loading.value = true
    error.value = null

    try {
      salaires.value = await getSalaires()
    } catch (err) {
      error.value = 'Impossible de charger les salaires'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  /**
   * Crée un salaire (POST) puis recharge la liste.
   *
   * Logique d'ÉCRITURE : elle vit dans le store, à côté des données qu'elle
   * modifie. Renvoie `true` en cas de succès pour que la page sache si elle
   * peut réinitialiser le formulaire.
   */
  async function createSalaire(payload: SalaireFormPayload): Promise<boolean> {
    saving.value = true
    error.value = null

    try {
      await createSalaireApi(payload)
      await loadSalaires()
      return true
    } catch (err) {
      error.value = 'Impossible d’enregistrer le salaire'
      console.error(err)
      return false
    } finally {
      saving.value = false
    }
  }

  return {
    salaires,
    loading,
    error,
    saving,
    loadSalaires,
    createSalaire,
  }
})
