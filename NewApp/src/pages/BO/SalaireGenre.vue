<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'

import BoNavbar from '@/components/layout/BO-Navbar.vue'
import { useUserStore } from '@/stores/userStore'
import { useSalaireStore } from '@/stores/salaireStore'
import { useSalaireGenre } from '@/composables/useSalaireGenre'

// Stores : données brutes (chargement).
const userStore = useUserStore()
const { users } = storeToRefs(userStore)

const salaireStore = useSalaireStore()
const { salaires } = storeToRefs(salaireStore)

// Composable : toute la logique métier (filtres, sommes, totaux par genre).
const { gender, rows, totalAvecGRH, totalSansGRH, recapGenres } = useSalaireGenre(users, salaires)

onMounted(() => {
  userStore.loadUsers()
  salaireStore.loadSalaires()
})

// Formate un montant sur 2 décimales (fr-FR), pour éviter les traînées binaires
// des additions de flottants (ex. 4377.5599999999995 → « 4 377,56 »).
function formatMontant(valeur: number): string {
  return valeur.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

defineOptions({ name: 'BoSalaireGenrePage' })
</script>

<template>
  <BoNavbar />

  <main class="page">
    <header class="page-header">
      <h1>Salaire par genre</h1>
    </header>

    <!-- Récapitulatif homme / femme / total — indépendant du filtre ci-dessous. -->
    <section class="recap">
      <h2>Récapitulatif par genre (toutes données)</h2>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Genre</th>
              <th>Salaire total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Homme (man)</td>
              <td>{{ formatMontant(recapGenres.man) }}</td>
            </tr>
            <tr>
              <td>Femme (woman)</td>
              <td>{{ formatMontant(recapGenres.woman) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td>{{ formatMontant(recapGenres.total) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>

    <section class="filters">
      <label class="field">
        <span>Genre</span>
        <select v-model="gender">
          <option value="man">man</option>
          <option value="woman">woman</option>
        </select>
      </label>
    </section>

    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>idUser</th>
            <th>gender</th>
            <th>nom</th>
            <th>prenoms</th>
            <th>salaire (GRH)</th>
            <th>salaire (Amount total)</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="row in rows" :key="row.idUser">
            <td>{{ row.idUser }}</td>
            <td>{{ row.gender }}</td>
            <td>{{ row.nom || '-' }}</td>
            <td>{{ row.prenom || '-' }}</td>
            <td>{{ formatMontant(row.salaireGRH) }}</td>
            <td>{{ formatMontant(row.salaireAmountTotal) }}</td>
          </tr>

          <tr v-if="rows.length === 0">
            <td colspan="6" class="empty">Aucun utilisateur pour ce genre.</td>
          </tr>
        </tbody>

        <tfoot>
          <tr>
            <td colspan="5">Salaire {{ gender }} (avec salaireGRH)</td>
            <td>{{ formatMontant(totalAvecGRH) }}</td>
          </tr>
          <tr>
            <td colspan="5">Salaire {{ gender }} (sans salaireGRH)</td>
            <td>{{ formatMontant(totalSansGRH) }}</td>
          </tr>
        </tfoot>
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

.recap {
  margin-bottom: 24px;
  max-width: 420px;
}

.recap h2 {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 600;
}

.filters {
  margin-bottom: 20px;
}

.field {
  display: grid;
  gap: 6px;
  max-width: 240px;
  color: #333333;
  font-size: 14px;
}

.field select {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  color: #333333;
  font-size: 14px;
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
