import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'

import { useUserStore } from '@/stores/userStore'
import { mapUserToListItem, mapUserToOption } from '@/mappers/UserMapper'

/**
 * Composable — logique métier utilisateurs / salariés.
 *
 * Lie le store (donnée `User[]`) à la présentation : recherche multi-critères,
 * dérivation des viewmodels (lignes de tableau, options de sélecteur) et
 * chargement. Une page appelle le store pour l'état brut à afficher ET ce
 * composable pour la logique.
 */
export function useUsers() {
  const userStore = useUserStore()
  const { users, loading, error } = storeToRefs(userStore)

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
      [item.nom, item.genre, item.identifiant].join(' ').toLowerCase().includes(value)
    )
  })

  /** Viewmodels d'option (dropdown, page Salaire). */
  const options = computed(() => users.value.map(mapUserToOption))

  function load() {
    return userStore.loadUsers()
  }

  return {
    users,
    loading,
    error,
    search,
    listItems,
    filteredListItems,
    options,
    load,
  }
}
