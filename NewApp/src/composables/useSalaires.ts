import { computed, ref, type Ref } from 'vue'

import type { Salaire } from '@/models/Salaire'
import type { User } from '@/models/User'
import { mapSalaireToListItem, mapSalaireToListItemWithSalarie } from '@/mappers/SalaireMapper'

/**
 * Composable PARAMÉTRÉ — logique métier salaires.
 *
 * On lui DONNE les données (`salaires`) au lieu qu'il aille les chercher dans
 * le store : il fonctionne avec n'importe quelle source et se teste sans store.
 * Il ne gère que la logique (dérivation de viewmodels, recherche) ; le
 * chargement / loading / error restent la responsabilité du store, géré par la
 * page.
 *
 * @param salaires Référence réactive vers la liste des `Salaire`.
 * @param users    (Optionnel) Référence vers les `User` déjà chargés, pour
 *                 joindre le nom du salarié à chaque ligne (colonne venant de
 *                 la foreign key `fk_user`). Sans users, `listItemsWithSalarie`
 *                 renvoie un nom vide.
 */
export function useSalaires(salaires: Ref<Salaire[]>, users?: Ref<User[]>) {
  const search = ref('')

  /** Table de correspondance `id du salarié → nom`, pour la jointure. */
  const nomsParSalarieId = computed(() => {
    const table = new Map<number, string>()

    for (const user of users?.value ?? []) {
      table.set(user.id, user.nomComplet || user.nom)
    }

    return table
  })

  /** Viewmodels de ligne (tableau des salaires). */
  const listItems = computed(() => salaires.value.map(mapSalaireToListItem))

  /** Viewmodels de ligne enrichis du nom du salarié (jointure FK). */
  const listItemsWithSalarie = computed(() =>
    salaires.value.map((salaire) =>
      mapSalaireToListItemWithSalarie(salaire, nomsParSalarieId.value),
    ),
  )

  /** Y a-t-il au moins un salaire ? */
  const hasSalaires = computed(() => salaires.value.length > 0)

  /** Liste filtrée par la recherche (libellé). */
  const filteredListItems = computed(() => {
    const value = search.value.trim().toLowerCase()

    if (!value) {
      return listItems.value
    }

    return listItems.value.filter((item) => item.libelle.toLowerCase().includes(value))
  })

  /** Salaires (models) d'un salarié donné, via `fk_user` → `salarieId`. */
  function salairesBySalarie(salarieId: number): Salaire[] {
    return salaires.value.filter((salaire) => salaire.salarieId === salarieId)
  }

  return {
    search,
    listItems,
    listItemsWithSalarie,
    filteredListItems,
    hasSalaires,
    salairesBySalarie,
  }
}
