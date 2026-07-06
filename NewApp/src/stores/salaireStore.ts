import { defineStore } from 'pinia'
import { ref } from 'vue'

import {
  getSalaires,
  getSalaireById,
  createSalaire as createSalaireApi,
  updateSalaire as updateSalaireApi,
  deleteSalaire as deleteSalaireApi,
} from '@/services/salaireService'
import type { Salaire } from '@/models/Salaire'
import type { SalaireFormPayload } from '@/view-models/SalaireFormPayload'

/**
 * Store salaires — CRUD complet.
 *
 * Toute la logique d'ÉCRITURE (create / update / delete) vit ici, à côté des
 * données qu'elle modifie, pour la maintenabilité : les pages n'appellent que
 * le store, jamais les services directement. Chaque écriture recharge la liste
 * puis renvoie `true`/`false` pour que la page sache si elle peut fermer son
 * formulaire.
 *
 *  - READ   : `loadSalaires` (liste), `fetchSalaire` (un seul)
 *  - CREATE : `createSalaire`
 *  - UPDATE : `updateSalaire`
 *  - DELETE : `deleteSalaire`
 */
export const useSalaireStore = defineStore('salaire', () => {
  const salaires = ref<Salaire[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const saving = ref(false)

  // ── READ ───────────────────────────────────────────────────────────────────

  /** Charge la liste complète des salaires. */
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
   * READ unitaire : renvoie un salaire par id (ou `null` en cas d'échec).
   *
   * Ne modifie pas la liste : utile quand une page a besoin de la fiche
   * complète d'un salaire précis.
   */
  async function fetchSalaire(id: number): Promise<Salaire | null> {
    error.value = null

    try {
      return await getSalaireById(id)
    } catch (err) {
      error.value = 'Impossible de charger le salaire'
      console.error(err)
      return null
    }
  }

  // ── CREATE ───────────────────────────────────────────────────────────────────

  /**
   * Crée un salaire (POST) puis recharge la liste. Renvoie `true` en cas de
   * succès pour que la page sache si elle peut réinitialiser le formulaire.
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

  // ── UPDATE ───────────────────────────────────────────────────────────────────

  /**
   * Modifie un salaire existant (PUT) puis recharge la liste. Renvoie `true` en
   * cas de succès pour que la page ferme le formulaire d'édition.
   */
  async function updateSalaire(id: number, payload: SalaireFormPayload): Promise<boolean> {
    saving.value = true
    error.value = null

    try {
      await updateSalaireApi(id, payload)
      await loadSalaires()
      return true
    } catch (err) {
      error.value = 'Impossible de modifier le salaire'
      console.error(err)
      return false
    } finally {
      saving.value = false
    }
  }

  // ── DELETE ───────────────────────────────────────────────────────────────────

  /**
   * Supprime un salaire (DELETE) puis recharge la liste. Renvoie `true` en cas
   * de succès.
   */
  async function deleteSalaire(id: number): Promise<boolean> {
    saving.value = true
    error.value = null

    try {
      await deleteSalaireApi(id)
      await loadSalaires()
      return true
    } catch (err) {
      error.value = 'Impossible de supprimer le salaire'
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
    // READ
    loadSalaires,
    fetchSalaire,
    // CREATE
    createSalaire,
    // UPDATE
    updateSalaire,
    // DELETE
    deleteSalaire,
  }
})
