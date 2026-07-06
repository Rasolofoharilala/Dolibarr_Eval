import { computed, reactive, type Ref } from 'vue'

import type { User } from '@/models/User'

/**
 * Composable PARAMÉTRÉ — sélection de salariés par filtre pour la génération de
 * salaires multiples (page SalaireMultipleSalaire).
 *
 * On lui DONNE les users (déjà chargés par le store) ; il ne gère que la
 * logique : filtrer les salariés (poste, genre, heures min/max). La génération
 * effective (appels createSalaire) reste pilotée par la page via le store.
 *
 * @param users Référence réactive vers la liste des `User`.
 */
export type FiltresSalaries = {
  poste: string
  genre: string
  heuresMin: string
  heuresMax: string
}

export function useSalaireMultiple(users: Ref<User[]>) {
  // État des champs de filtre (liés aux <input>/<select> de la page).
  const filtres = reactive<FiltresSalaries>({
    poste: '',
    genre: '',
    heuresMin: '',
    heuresMax: '',
  })

  /** Postes distincts présents (pour alimenter le dropdown Poste). */
  const postes = computed(() => {
    const set = new Set<string>()
    for (const user of users.value) {
      if (user.poste) {
        set.add(user.poste)
      }
    }
    return Array.from(set).sort()
  })

  function heuresDansBornes(heures: number): boolean {
    if (filtres.heuresMin.trim() !== '' && heures < Number(filtres.heuresMin)) {
      return false
    }
    if (filtres.heuresMax.trim() !== '' && heures > Number(filtres.heuresMax)) {
      return false
    }
    return true
  }

  /**
   * Salariés retenus par le filtre. Un critère vide n'exclut rien ; les
   * critères se combinent en ET.
   */
  const salariesFiltres = computed<User[]>(() =>
    users.value.filter(
      (user) =>
        (filtres.poste === '' || user.poste === filtres.poste) &&
        (filtres.genre === '' || user.genre === filtres.genre) &&
        heuresDansBornes(user.heureTravailSemaine),
    ),
  )

  function reinitialiserFiltres() {
    filtres.poste = ''
    filtres.genre = ''
    filtres.heuresMin = ''
    filtres.heuresMax = ''
  }

  return {
    filtres,
    postes,
    salariesFiltres,
    reinitialiserFiltres,
  }
}
