import { defineStore } from 'pinia'
import { ref } from 'vue'

import { getEmployees } from '@/services/userService'
import type { User } from '@/models/User'

/**
 * Store utilisateurs.
 *
 * Détient la donnée métier (`User[]`) et l'état de chargement. Le store se
 * contente d'appeler le getter du service et de stocker le résultat : la
 * logique métier (filtrage, dérivation de viewmodels) vit dans les composables.
 */
export const useUserStore = defineStore('user', () => {
  const users = ref<User[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function loadUsers() {
    loading.value = true
    error.value = null

    try {
      users.value = await getEmployees()
    } catch (err) {
      error.value = 'Impossible de charger les salariés'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  return {
    users,
    loading,
    error,
    loadUsers,
  }
})
