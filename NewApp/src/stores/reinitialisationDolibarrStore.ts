import { defineStore } from 'pinia'
import { ref } from 'vue'

import { RESOURCES_A_VIDER } from '@/services/dolibarrResetService'

/**
 * Store de réinitialisation Dolibarr.
 *
 * Orchestration de l'ÉCRITURE (comme `salaireStore` : la logique d'écriture vit
 * dans le store). Pour chaque ressource déclarée dans `RESOURCES_A_VIDER`, on
 * récupère les ids puis on les supprime un par un. L'ordre (enfants → parents)
 * est porté par le tableau, pas par ce store : ajouter un endpoint ne touche
 * jamais cette boucle.
 */
export const useReinitialisationDolibarrStore = defineStore('reinitialisationDolibarr', () => {
  const running = ref(false)
  const error = ref<string | null>(null)
  const progress = ref<string | null>(null)
  const totalSupprime = ref(0)

  async function reinitialiser(): Promise<boolean> {
    running.value = true
    error.value = null
    progress.value = null
    totalSupprime.value = 0

    try {
      for (const resource of RESOURCES_A_VIDER) {
        progress.value = `Suppression : ${resource.nom}…`
        const ids = await resource.getIds()

        for (const id of ids) {
          await resource.remove(id)
          totalSupprime.value += 1
        }
      }

      progress.value = 'Réinitialisation terminée.'
      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Erreur inconnue'
      console.error(err)
      return false
    } finally {
      running.value = false
    }
  }

  return {
    running,
    error,
    progress,
    totalSupprime,
    reinitialiser,
  }
})
