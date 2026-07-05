import { computed, ref, type Ref } from 'vue'

import type { User } from '@/models/User'
import type { Salaire } from '@/models/Salaire'
import type { SalaireMoisRow } from '@/view-models/SalaireMoisRow'
import { sumSalaire, salairesByUser, usersInSalaires } from '@/composables/useSalaireCalculs'

/**
 * Composable PARAMÉTRÉ — dashboard COMBINÉ « par mois ET par genre ».
 *
 * Applique les deux filtres à la suite : d'abord le mois (sur la date de début
 * du salaire), puis le genre (sur les utilisateurs concernés). Tout le calcul
 * réutilise les briques communes — aucune logique de somme réécrite.
 *
 * @param users    Référence réactive vers les `User`.
 * @param salaires Référence réactive vers les `Salaire`.
 */
export function useSalaireMoisGenre(users: Ref<User[]>, salaires: Ref<Salaire[]>) {
  const mois = ref<string>('')
  const gender = ref<string>('man')

  /** Filtre 1 — salaires dont la date de début tombe sur le mois choisi. */
  const salairesDuMois = computed(() => {
    if (!mois.value) {
      return []
    }
    return salaires.value.filter((salaire) => salaire.dateDebut.slice(0, 7) === mois.value)
  })

  /**
   * Filtre 2 — utilisateurs concernés par le mois ET du genre choisi.
   * On part des users présents dans les salaires du mois, puis on restreint
   * au genre.
   */
  const usersConcernes = computed(() =>
    usersInSalaires(salairesDuMois.value, users.value).filter(
      (user) => user.genre === gender.value,
    ),
  )

  /** Lignes du tableau : un user concerné = une ligne (GRH + total du mois). */
  const rows = computed<SalaireMoisRow[]>(() =>
    usersConcernes.value.map((user) => ({
      idUser: user.id,
      nom: user.nom,
      prenom: user.prenom,
      salaireGRH: user.salaire,
      salaireTotal: sumSalaire(salairesByUser(salairesDuMois.value, user.id)),
    })),
  )

  const totalSalaireGRH = computed(() =>
    rows.value.reduce((total, row) => total + row.salaireGRH, 0),
  )

  const totalSalaireAmount = computed(() =>
    rows.value.reduce((total, row) => total + row.salaireTotal, 0),
  )

  /** Total AVEC GRH = somme GRH + somme des montants du mois (pour ce genre). */
  const totalAvecGRH = computed(() => totalSalaireGRH.value + totalSalaireAmount.value)

  /** Total SANS GRH = somme des montants du mois uniquement. */
  const totalSansGRH = computed(() => totalSalaireAmount.value)

  return {
    mois,
    gender,
    salairesDuMois,
    usersConcernes,
    rows,
    totalSalaireGRH,
    totalSalaireAmount,
    totalAvecGRH,
    totalSansGRH,
  }
}
