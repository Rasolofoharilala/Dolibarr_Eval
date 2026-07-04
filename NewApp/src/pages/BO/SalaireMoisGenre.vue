<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'

import BoNavbar from '@/components/layout/BO-Navbar.vue'
import { useUserStore } from '@/stores/userStore'
import { useSalaireStore } from '@/stores/salaireStore'
import { useSalaireMoisGenre } from '@/composables/useSalaireMoisGenre'

const userStore = useUserStore()
const { users } = storeToRefs(userStore)

const salaireStore = useSalaireStore()
const { salaires } = storeToRefs(salaireStore)

const {
  mois,
  gender,
  rows,
  totalAvecGRH,
  totalSansGRH,
} = useSalaireMoisGenre(users, salaires)

onMounted(() => {
  userStore.loadUsers()
  salaireStore.loadSalaires()
})

defineOptions({ name: 'BoSalaireMoisGenrePage' })
</script>

<template>
  <BoNavbar />

  <main class="page">
    <header class="page-header">
      <h1>Salaire par mois et genre</h1>
    </header>

    <section class="filters">
      <label class="field">
        <span>Mois</span>
        <input v-model="mois" type="month" />
      </label>

      <label class="field">
        <span>Genre</span>
        <select v-model="gender">
          <option value="man">man</option>
          <option value="woman">woman</option>
        </select>
      </label>
    </section>

    <p v-if="!mois" class="state">Sélectionnez un mois.</p>

    <template v-else>
      <h2 class="section-title">Mois : {{ mois }} — Genre : {{ gender }}</h2>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>salaire (GRH)</th>
              <th>salaire total (mois)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.idUser">
              <td>{{ row.prenom }} {{ row.nom }}</td>
              <td>{{ row.salaireGRH }}</td>
              <td>{{ row.salaireTotal }}</td>
            </tr>
            <tr v-if="rows.length === 0">
              <td colspan="3" class="empty">Aucun utilisateur pour ce mois et ce genre.</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2">Total {{ gender }} — mois {{ mois }} (avec GRH)</td>
              <td>{{ totalAvecGRH }}</td>
            </tr>
            <tr>
              <td colspan="2">Total {{ gender }} — mois {{ mois }} (sans GRH)</td>
              <td>{{ totalSansGRH }}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </template>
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
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.field {
  display: grid;
  gap: 6px;
  max-width: 240px;
  color: #333333;
  font-size: 14px;
}

.field input,
.field select {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  color: #333333;
  font-size: 14px;
}

.section-title {
  margin: 8px 0 16px;
  font-size: 20px;
}

.state {
  margin: 8px 0;
  color: #777777;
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

.empty {
  color: #777777;
}

tfoot td {
  font-weight: 600;
  color: #2d001f;
  border-top: 2px solid #d4d4d4;
}
</style>
