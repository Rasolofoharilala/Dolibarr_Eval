import { computed, ref, type Ref } from 'vue'

import type { User } from '@/models/User'
import type { Salaire } from '@/models/Salaire'
import type { SalaireGenreRow } from '@/view-models/SalaireGenreRow'

/**
 * Composable PARAMÉTRÉ — logique métier « Salaire par genre ».
 *
 * On lui DONNE les users et les salaires (déjà chargés par leurs stores) ; il
 * ne va rien chercher lui-même. Il porte toute la logique demandée par la page :
 * filtrage par genre, récupération des salaires d'un user, somme des montants,
 * construction des lignes du tableau et des totaux par genre.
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

  /** Récupère la liste des salaires appartenant à l'utilisateur donné. */
  function filterSalaireByIdUser(idUser: number): Salaire[] {
    return salaires.value.filter((salaire) => salaire.salarieId === idUser)
  }

  /**
   * Somme les montants (`amount`) des salaires de l'utilisateur donné.
   * @returns la somme totale des `amount`.
   */
  function sumSalaire(idUser: number): number {
    return filterSalaireByIdUser(idUser).reduce((total, salaire) => total + salaire.montant, 0)
  }

  /** Lignes du tableau pour le genre sélectionné. */
  const rows = computed<SalaireGenreRow[]>(() =>
    filterUserByGender(gender.value).map((user) => ({
      idUser: user.id,
      gender: user.genre,
      nom: user.nom,
      prenom: user.prenom,
      salaireGRH: user.salaire,
      salaireAmountTotal: sumSalaire(user.id),
    }))
  )

  /** Somme des salaires GRH (colonne /users `salary`) sur les lignes affichées. */
  const totalSalaireGRH = computed(() =>
    rows.value.reduce((total, row) => total + row.salaireGRH, 0)
  )

  /** Somme des montants totaux (/salaries `amount`) sur les lignes affichées. */
  const totalSalaireAmount = computed(() =>
    rows.value.reduce((total, row) => total + row.salaireAmountTotal, 0)
  )

  /** Total AVEC salaire GRH = somme GRH + somme amount total. */
  const totalAvecGRH = computed(() => totalSalaireGRH.value + totalSalaireAmount.value)

  /** Total SANS salaire GRH = somme amount total uniquement. */
  const totalSansGRH = computed(() => totalSalaireAmount.value)

  return {
    gender,
    filterUserByGender,
    filterSalaireByIdUser,
    sumSalaire,
    rows,
    totalSalaireGRH,
    totalSalaireAmount,
    totalAvecGRH,
    totalSansGRH,
  }
}
