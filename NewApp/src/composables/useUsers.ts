import { computed, ref, type Ref } from 'vue'

import type { User } from '@/models/User'
import { mapUserToListItem, mapUserToOption } from '@/mappers/UserMapper'

/**
 * Composable PARAMÉTRÉ — logique métier utilisateurs / salariés.
 *
 * On lui DONNE les données (`users`) au lieu qu'il aille les chercher dans le
 * store. Conséquences : il fonctionne avec n'importe quelle source (store,
 * props, autre composable…) et se teste sans monter de store.
 *
 * Il ne gère QUE la logique (recherche, dérivation de viewmodels). Le
 * chargement / loading / error restent la responsabilité du store, géré par
 * la page.
 *
 * @param users Référence réactive vers la liste des `User` (ex: `storeToRefs`).
 */
export function useUsers(users: Ref<User[]>) {
  const search = ref('')

  /** Viewmodels de ligne (page Liste). */
  const listItems = computed(() => users.value.map(mapUserToListItem))

  /** Liste filtrée par la recherche multi-critères. */
  const filteredListItems = computed(() => {
    const value = search.value.trim().toLowerCase()

    if (!value) {
      return listItems.value
    }

    return listItems.value.filter((item) =>
      [item.nom, item.genre, item.identifiant].join(' ').toLowerCase().includes(value),
    )
  })

  /** Viewmodels d'option (dropdown, page Salaire). */
  const options = computed(() => users.value.map(mapUserToOption))

  return {
    search,
    listItems,
    filteredListItems,
    options,
  }
}
