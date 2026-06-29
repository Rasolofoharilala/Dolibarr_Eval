<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'

import FoNavbar from '@/components/layout/FO-Navbar.vue'
import { useSalarieStore } from '@/stores/salarieStore'

const salarieStore = useSalarieStore()
const { salaries, loading, error } = storeToRefs(salarieStore)
const search = ref('')

const filteredSalaries = computed(() => {
  const value = search.value.trim().toLowerCase()

  if (!value) {
    return salaries.value
  }

  return salaries.value.filter((salarie) => {
    return [salarie.nom, salarie.genre, salarie.identifiant]
      .join(' ')
      .toLowerCase()
      .includes(value)
  })
})

onMounted(() => {
  salarieStore.loadSalaries()
})
</script>

<template>
  <FoNavbar />

  <main class="page">
    <header class="page-header">
      <h1>Liste salariee</h1>
    </header>

    <section class="filters" aria-label="Filtres salaries">
      <label class="field">
        <span>Filtre multi criteres</span>
        <input
          v-model="search"
          type="search"
          placeholder="Nom, genre ou identifiant"
        />
      </label>
    </section>

    <p v-if="loading" class="state">Chargement des salaries...</p>
    <p v-else-if="error" class="state state-error">{{ error }}</p>
    <p v-else-if="filteredSalaries.length === 0" class="state">Aucun salarie trouve.</p>

    <div v-else class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Nom</th>
            <th>Genre</th>
            <th>Identifiant</th>
            <th>Heures / semaine</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="salarie in filteredSalaries" :key="salarie.identifiant || salarie.nom">
            <td>{{ salarie.nom || '-' }}</td>
            <td>{{ salarie.genre || '-' }}</td>
            <td>{{ salarie.identifiant || '-' }}</td>
            <td>{{ salarie.heureTravailSemaine }}</td>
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

.filters {
  margin-bottom: 20px;
}

.field {
  display: grid;
  gap: 6px;
  max-width: 360px;
  color: #333333;
  font-size: 14px;
}

.field input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  color: #333333;
  font-size: 14px;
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
</style>
