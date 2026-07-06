import { computed, ref } from 'vue'

import type { JourFerie, JourFerieForm } from '@/models/JourFerie'

/**
 * Composable — logique du formulaire de jour férié (création + édition).
 *
 * Gère les champs saisis, l'id en cours d'édition (null = création), le
 * remplissage depuis une ligne existante et la réinitialisation. Ne parle pas
 * au store : la page appelle le store pour persister.
 */
export function useJourFerieForm() {
  const editingId = ref<number | null>(null)

  const libelle = ref('')
  // Un jour férié = une date unique.
  const date = ref('')

  /** Est-on en train de modifier un jour férié existant ? */
  const isEditing = computed(() => editingId.value !== null)

  /** Vide le formulaire (retour en mode création). */
  function reset() {
    editingId.value = null
    libelle.value = ''
    date.value = ''
  }

  /** Remplit le formulaire depuis un jour férié existant (mode édition). */
  function fillFrom(jour: JourFerie) {
    editingId.value = jour.id
    libelle.value = jour.libelle
    date.value = jour.date
  }

  /** Construit le viewmodel de formulaire à partir des champs. */
  function toForm(): JourFerieForm {
    return {
      libelle: libelle.value.trim(),
      date: date.value,
    }
  }

  /** Validation minimale : libellé et date requis. */
  function isValid(): boolean {
    return Boolean(libelle.value.trim() && date.value)
  }

  return {
    editingId,
    libelle,
    date,
    isEditing,
    reset,
    fillFrom,
    toForm,
    isValid,
  }
}
