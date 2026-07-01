import { defineStore } from 'pinia'
import { ref } from 'vue'

import { getSalaire } from '@/services/salaireService'
import type { Salaire } from '@/models/Salaire'

export const useSalaireStore = defineStore('salaire', () => {
  const salaires = ref<Salaire[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function loadSalaires() {
    loading.value = true
    error.value = null

    try {
      salaires.value = await getSalaire()
    } catch (err) {
      error.value = 'Impossible de charger les salaires'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  return {
    salaires,
    loading,
    error,
    loadSalaires,
  }
})
