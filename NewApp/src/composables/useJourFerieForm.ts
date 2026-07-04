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
  const dateDebut = ref('')
  const dateFin = ref('')
  const remunere = ref(false)

  /** Est-on en train de modifier un jour férié existant ? */
  const isEditing = computed(() => editingId.value !== null)

  /** Vide le formulaire (retour en mode création). */
  function reset() {
    editingId.value = null
    libelle.value = ''
    dateDebut.value = ''
    dateFin.value = ''
    remunere.value = false
  }

  /** Remplit le formulaire depuis un jour férié existant (mode édition). */
  function fillFrom(jour: JourFerie) {
    editingId.value = jour.id
    libelle.value = jour.libelle
    dateDebut.value = jour.dateDebut
    dateFin.value = jour.dateFin
    remunere.value = jour.remunere
  }

  /** Construit le viewmodel de formulaire à partir des champs. */
  function toForm(): JourFerieForm {
    return {
      libelle: libelle.value.trim(),
      dateDebut: dateDebut.value,
      dateFin: dateFin.value,
      remunere: remunere.value,
    }
  }

  /** Validation minimale : libellé et dates requis. */
  function isValid(): boolean {
    return Boolean(libelle.value.trim() && dateDebut.value && dateFin.value)
  }

  return {
    editingId,
    libelle,
    dateDebut,
    dateFin,
    remunere,
    isEditing,
    reset,
    fillFrom,
    toForm,
    isValid,
  }
}
