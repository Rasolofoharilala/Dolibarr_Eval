<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'

import BoNavbar from '@/components/layout/BO-Navbar.vue'
import { useUserStore } from '@/stores/userStore'
import { useSalaireStore } from '@/stores/salaireStore'
import { usePaymentStore } from '@/stores/paymentStore'
import { useSalaireMois } from '@/composables/useSalaireMois'
import { getStatutSalaire, LIBELLES_STATUT } from '@/utils/statutSalaire'
import { refLisibleDansListe } from '@/utils/ref'

// Stores : données brutes (chargement).
const userStore = useUserStore()
const { users } = storeToRefs(userStore)

const salaireStore = useSalaireStore()
const { salaires } = storeToRefs(salaireStore)

// Paiements : nécessaires pour le STATUT RÉEL (source unique statutSalaire).
const paymentStore = usePaymentStore()
const { payments } = storeToRefs(paymentStore)

// Composable : logique métier « par mois ».
const { mois, salairesDuMois, cartes, rows, totalAvecGRH, totalSansGRH } = useSalaireMois(
  users,
  salaires,
)

/** Libellé de statut d'un salaire, recalculé depuis les paiements réels. */
function libelleStatut(salaireId: number, montant: number): string {
  return LIBELLES_STATUT[getStatutSalaire(payments.value, salaireId, montant).statut]
}

onMounted(() => {
  userStore.loadUsers()
  salaireStore.loadSalaires()
  paymentStore.loadPayments()
})

defineOptions({ name: 'BoSalaireMoisPage' })
</script>

<template>
  <BoNavbar />

  <main class="page">
    <header class="page-header">
      <h1>Salaire par mois</h1>
    </header>

    <section class="filters">
      <label class="field">
        <span>Mois (date de début du salaire)</span>
        <input v-model="mois" type="month" />
      </label>
    </section>

    <p v-if="!mois" class="state">Sélectionnez un mois.</p>

    <template v-else>
      <h2 class="section-title">Mois : {{ mois }}</h2>

      <!-- Liste plate de tous les salaires du mois -->
      <section class="block">
        <h3>Salaires du mois</h3>

        <p v-if="salairesDuMois.length === 0" class="state">Aucun salaire pour ce mois.</p>

        <div v-else class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Libellé</th>
                <th>Salarié</th>
                <th>Montant</th>
                <th>Date début</th>
                <th>Date fin</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="salaire in salairesDuMois" :key="salaire.id">
                <td>{{ refLisibleDansListe(salaire.id, salaires) }}</td>
                <td>{{ salaire.libelle }}</td>
                <td>{{ salaire.salarieId }}</td>
                <td>{{ salaire.montant }}</td>
                <td>{{ salaire.dateDebut }}</td>
                <td>{{ salaire.dateFin }}</td>
                <td>{{ libelleStatut(salaire.id, salaire.montant) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Une carte par utilisateur (un user peut avoir plusieurs salaires) -->
      <section class="block">
        <h3>Par utilisateur</h3>

        <div class="cards">
          <article v-for="carte in cartes" :key="carte.idUser" class="card">
            <header class="card-header">
              <strong>#{{ carte.idUser }} — {{ carte.nomComplet }}</strong>
              <span class="card-total">Total : {{ carte.total }}</span>
            </header>

            <ul class="card-list">
              <li v-for="salaire in carte.salaires" :key="salaire.id">
                {{ salaire.libelle }} — {{ salaire.montant }} ({{ salaire.dateDebut }} →
                {{ salaire.dateFin }})
              </li>
            </ul>
          </article>
        </div>
      </section>

      <!-- Tableau des totaux + GRH -->
      <section class="block">
        <h3>Totaux</h3>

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
                <td colspan="3" class="empty">Aucun utilisateur pour ce mois.</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td colspan="2">Total salaire mois {{ mois }} (avec GRH)</td>
                <td>{{ totalAvecGRH }}</td>
              </tr>
              <tr>
                <td colspan="2">Total salaire mois {{ mois }} (sans GRH)</td>
                <td>{{ totalSansGRH }}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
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
  margin-bottom: 20px;
}

.field {
  display: grid;
  gap: 6px;
  max-width: 280px;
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

.section-title {
  margin: 8px 0 16px;
  font-size: 20px;
}

.block {
  margin-bottom: 28px;
}

.block h3 {
  margin: 0 0 10px;
  font-size: 16px;
  font-weight: 600;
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

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}

.card {
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  padding: 12px 14px;
  background: #ffffff;
}

.card-header {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  align-items: baseline;
}

.card-total {
  color: #2d001f;
  font-weight: 600;
  white-space: nowrap;
}

.card-list {
  margin: 0;
  padding-left: 18px;
  color: #444444;
  font-size: 14px;
}

.card-list li {
  margin-bottom: 4px;
}
</style>
