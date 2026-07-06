import { computed, ref, type Ref } from 'vue'

import type { User } from '@/models/User'
import type { Salaire } from '@/models/Salaire'
import type { SalaireGenreRow } from '@/view-models/SalaireGenreRow'
import { sumSalaire, salairesByUser } from '@/composables/useSalaireCalculs'

/**
 * Composable PARAMÉTRÉ — logique métier « Salaire par genre ».
 *
 * On lui DONNE les users et les salaires (déjà chargés par leurs stores) ; il
 * ne va rien chercher lui-même. Il porte SON filtre propre (par genre) et
 * réutilise les briques communes (`sumSalaire`, `salairesByUser`) pour le reste.
 *
 * @param users    Référence réactive vers les `User`.
 * @param salaires Référence réactive vers les `Salaire`.
 */
export function useSalaireGenre(users: Ref<User[]>, salaires: Ref<Salaire[]>) {
  // Genre sélectionné dans le <select> ('man' | 'woman').
  const gender = ref<string>('man')

  /** Filtre la liste des users pour ne garder que ceux du genre donné. */
  function filterUserByGender(genderValue: string): User[] {
    return users.value.filter((user) => user.genre === genderValue)
  }

  /** Lignes du tableau pour le genre sélectionné. */
  const rows = computed<SalaireGenreRow[]>(() =>
    filterUserByGender(gender.value).map((user) => ({
      idUser: user.id,
      gender: user.genre,
      nom: user.nom,
      prenom: user.prenom,
      salaireGRH: user.salaire,
      salaireAmountTotal: sumSalaire(salairesByUser(salaires.value, user.id)),
    })),
  )

  /** Somme des salaires GRH (colonne /users `salary`) sur les lignes affichées. */
  const totalSalaireGRH = computed(() =>
    rows.value.reduce((total, row) => total + row.salaireGRH, 0),
  )

  /** Somme des montants totaux (/salaries `amount`) sur les lignes affichées. */
  const totalSalaireAmount = computed(() =>
    rows.value.reduce((total, row) => total + row.salaireAmountTotal, 0),
  )

  /** Total AVEC salaire GRH = somme GRH + somme amount total. */
  const totalAvecGRH = computed(() => totalSalaireGRH.value + totalSalaireAmount.value)

  /** Total SANS salaire GRH = somme amount total uniquement. */
  const totalSansGRH = computed(() => totalSalaireAmount.value)

  // ── Récapitulatif par genre — INDÉPENDANT du filtre `gender` ────────────────
  // Calculé sur TOUS les users (pas via `rows`, qui est filtré par le <select>).

  /** Total (GRH + amount total) pour un genre donné. */
  function totalPourGenre(genderValue: string): number {
    return filterUserByGender(genderValue).reduce((total, user) => {
      const amount = sumSalaire(salairesByUser(salaires.value, user.id))
      return total + user.salaire + amount
    }, 0)
  }

  /** Récapitulatif homme / femme / total, toujours sur l'ensemble des données. */
  const recapGenres = computed(() => {
    const man = totalPourGenre('man')
    const woman = totalPourGenre('woman')
    return { man, woman, total: man + woman }
  })

  return {
    gender,
    filterUserByGender,
    rows,
    totalSalaireGRH,
    totalSalaireAmount,
    totalAvecGRH,
    totalSansGRH,
    recapGenres,
  }
}
