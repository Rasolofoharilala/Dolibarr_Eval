import { defineStore } from 'pinia'
import { ref } from 'vue'

import {
  getJoursFeries,
  createJourFerie as createJourFerieApi,
  updateJourFerie as updateJourFerieApi,
  deleteJourFerie as deleteJourFerieApi,
  getJoursFeriesByDate,
} from '@/services/jourFerieService'
import type { JourFerie, JourFerieForm } from '@/models/JourFerie'

/**
 * Store jours fériés.
 *
 * Détient la liste et l'état ; porte les actions CRUD (écriture) qui appellent
 * le service puis rechargent la liste. La page ne parle qu'au store.
 */
export const useJourFerieStore = defineStore('jourFerie', () => {
  const joursFeries = ref<JourFerie[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const error = ref<string | null>(null)

  async function loadJoursFeries() {
    loading.value = true
    error.value = null
    try {
      joursFeries.value = await getJoursFeries()
    } catch (err) {
      error.value = 'Impossible de charger les jours fériés'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  /**
   * Jours fériés d'un mois donné (`YYYY-MM`). Ne modifie PAS la liste globale
   * `joursFeries` : renvoie juste le sous-ensemble pour la page qui le demande.
   */
  async function getJoursFeriesByMois(moisAnnee: string): Promise<JourFerie[]> {
    try {
      return await getJoursFeriesByDate(moisAnnee)
    } catch (err) {
      error.value = 'Impossible de charger les jours fériés'
      console.error(err)
      return []
    }
  }

  async function createJourFerie(form: JourFerieForm): Promise<boolean> {
    saving.value = true
    error.value = null
    try {
      await createJourFerieApi(form)
      await loadJoursFeries()
      return true
    } catch (err) {
      error.value = 'Impossible de créer le jour férié'
      console.error(err)
      return false
    } finally {
      saving.value = false
    }
  }

  async function updateJourFerie(id: number, form: JourFerieForm): Promise<boolean> {
    saving.value = true
    error.value = null
    try {
      await updateJourFerieApi(id, form)
      await loadJoursFeries()
      return true
    } catch (err) {
      error.value = 'Impossible de modifier le jour férié'
      console.error(err)
      return false
    } finally {
      saving.value = false
    }
  }

  async function deleteJourFerie(id: number): Promise<boolean> {
    saving.value = true
    error.value = null
    try {
      await deleteJourFerieApi(id)
      await loadJoursFeries()
      return true
    } catch (err) {
      error.value = 'Impossible de supprimer le jour férié'
      console.error(err)
      return false
    } finally {
      saving.value = false
    }
  }

  return {
    joursFeries,
    loading,
    saving,
    error,
    loadJoursFeries,
    getJoursFeriesByMois,
    createJourFerie,
    updateJourFerie,
    deleteJourFerie,
  }
})
