import { defineStore } from 'pinia'
import { ref } from 'vue'

import { getSalaries } from '@/services/salarieService'
import type { Salarie } from '@/models/Salarie'

export const useSalarieStore = defineStore('salarie', () => {
  const salaries = ref<Salarie[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function loadSalaries() {
    loading.value = true
    error.value = null

    try {
      salaries.value = await getSalaries()
    } catch (err) {
      error.value = 'Impossible de charger les salariés'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  return {
    salaries,
    loading,
    error,
    loadSalaries,
  }
})
