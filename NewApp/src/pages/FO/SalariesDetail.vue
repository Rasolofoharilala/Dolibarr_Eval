<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'

import FoNavbar from '@/components/layout/FO-Navbar.vue'
import { useUserStore } from '@/stores/userStore'
import { useUsers } from '@/composables/useUsers'

defineOptions({ name: 'FoSalariesDetailPage' })

// Store : chargement + état. Composable : viewmodels de ligne (sans filtre ici).
const userStore = useUserStore()
const { users, loading, error } = storeToRefs(userStore)
const { listItems } = useUsers(users)

onMounted(() => {
  userStore.loadUsers()
})
</script>

<template>
  <FoNavbar />

  <main class="page">
    <header class="page-header">
      <h1>Liste des salariés</h1>
    </header>

    <p v-if="loading" class="state">Chargement des salariés...</p>
    <p v-else-if="error" class="state state-error">{{ error }}</p>
    <p v-else-if="listItems.length === 0" class="state">Aucun salarié trouvé.</p>

    <div v-else class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Nom</th>
            <th>Genre</th>
            <th>Identifiant</th>
            <th>Heures / semaine</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in listItems" :key="item.id">
            <td>{{ item.nom || '-' }}</td>
            <td>{{ item.genre || '-' }}</td>
            <td>{{ item.identifiant || '-' }}</td>
            <td>{{ item.heureTravailSemaine }}</td>
            <td>
              <RouterLink :to="`/fo/salarie/${item.id}`" class="detail-link">
                Voir le détail
              </RouterLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </main>
</template>

<style scoped>
.page {
  padding: 24px 16px;
}

.page-header {
  margin-bottom: 16px;
}

.page-header h1 {
  margin: 0;
  font-size: 28px;
  font-weight: 600;
}

.state {
  margin: 16px 0 0;
  color: #555555;
}

.state-error {
  color: #b42318;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  background: #ffffff;
}

th,
td {
  padding: 10px 12px;
  border-bottom: 1px solid #e5e5e5;
  text-align: left;
}

th {
  color: #333333;
  font-size: 14px;
  font-weight: 600;
}

td {
  color: #444444;
  font-size: 14px;
}

.detail-link {
  color: #7560b3;
  font-weight: 600;
  text-decoration: none;
}

.detail-link:hover {
  text-decoration: underline;
}
</style>
