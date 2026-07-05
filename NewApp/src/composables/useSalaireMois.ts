import { computed, ref, type Ref } from 'vue'

import type { User } from '@/models/User'
import type { Salaire } from '@/models/Salaire'
import type { SalaireMoisRow } from '@/view-models/SalaireMoisRow'
import type { SalaireMoisCarte } from '@/view-models/SalaireMoisCarte'
import { mapSalaireToListItem } from '@/mappers/SalaireMapper'
import { sumSalaire, salairesByUser, usersInSalaires } from '@/composables/useSalaireCalculs'

/**
 * Composable PARAMÉTRÉ — logique métier « Salaire par mois ».
 *
 * Le mois de référence est la date de DÉBUT du salaire (`dateDebut`, mappée
 * depuis /salaries `datesp`), au format `AAAA-MM`.
 *
 * SON filtre propre est `filterSalaireByMois`. Tout le reste réutilise les
 * briques communes (`sumSalaire`, `salairesByUser`, `usersInSalaires`).
 *
 * @param users    Référence réactive vers les `User`.
 * @param salaires Référence réactive vers les `Salaire`.
 */
export function useSalaireMois(users: Ref<User[]>, salaires: Ref<Salaire[]>) {
  // Mois sélectionné (input type=month), format 'AAAA-MM'.
  const mois = ref<string>('')

  /** Le mois (AAAA-MM) d'un salaire, tiré de sa date de début. */
  function moisDeSalaire(salaire: Salaire): string {
    return salaire.dateDebut.slice(0, 7)
  }

  /** Filtre propre au mois : les salaires dont la date de début est ce mois. */
  function filterSalaireByMois(moisValue: string): Salaire[] {
    if (!moisValue) {
      return []
    }
    return salaires.value.filter((salaire) => moisDeSalaire(salaire) === moisValue)
  }

  /** Salaires du mois sélectionné. */
  const salairesDuMois = computed(() => filterSalaireByMois(mois.value))

  /**
   * Salaires d'un utilisateur POUR LE MOIS (alias de l'énoncé
   * `getSalaireUserByMonth`). Réutilise la brique `salairesByUser` sur la liste
   * déjà réduite au mois.
   */
  function getSalaireUserByMonth(salairesMois: Salaire[], idUser: number): Salaire[] {
    return salairesByUser(salairesMois, idUser)
  }

  /** Utilisateurs concernés par le mois (alias `filterUser` de l'énoncé). */
  const usersDuMois = computed(() => usersInSalaires(salairesDuMois.value, users.value))

  /** Une carte par utilisateur : l'utilisateur + ses salaires du mois. */
  const cartes = computed<SalaireMoisCarte[]>(() =>
    usersDuMois.value.map((user) => {
      const sal = getSalaireUserByMonth(salairesDuMois.value, user.id)
      return {
        idUser: user.id,
        nomComplet: user.nomComplet || user.nom,
        salaires: sal.map(mapSalaireToListItem),
        total: sumSalaire(sal),
      }
    }),
  )

  /** Lignes du tableau des totaux (un user concerné = une ligne). */
  const rows = computed<SalaireMoisRow[]>(() =>
    usersDuMois.value.map((user) => ({
      idUser: user.id,
      nom: user.nom,
      prenom: user.prenom,
      salaireGRH: user.salaire,
      salaireTotal: sumSalaire(getSalaireUserByMonth(salairesDuMois.value, user.id)),
    })),
  )

  const totalSalaireGRH = computed(() =>
    rows.value.reduce((total, row) => total + row.salaireGRH, 0),
  )

  const totalSalaireAmount = computed(() =>
    rows.value.reduce((total, row) => total + row.salaireTotal, 0),
  )

  /** Total AVEC GRH = somme GRH + somme des montants du mois. */
  const totalAvecGRH = computed(() => totalSalaireGRH.value + totalSalaireAmount.value)

  /** Total SANS GRH = somme des montants du mois uniquement. */
  const totalSansGRH = computed(() => totalSalaireAmount.value)

  return {
    mois,
    filterSalaireByMois,
    getSalaireUserByMonth,
    salairesDuMois,
    usersDuMois,
    cartes,
    rows,
    totalSalaireGRH,
    totalSalaireAmount,
    totalAvecGRH,
    totalSansGRH,
  }
}
