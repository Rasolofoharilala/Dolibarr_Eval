<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'

import FoNavbar from '@/components/layout/FO-Navbar.vue'
import { useUserStore } from '@/stores/userStore'
import { useSalaireStore } from '@/stores/salaireStore'
import { useSalaires } from '@/composables/useSalaires'
import { usePaymentStore } from '@/stores/paymentStore'
import { usePayments } from '@/composables/usePayments'
import { refLisibleDansListe } from '@/utils/ref'

defineOptions({ name: 'FoSalarieDetailPage' })

const route = useRoute()
const salarieId = computed(() => Number(route.params.id))

// Users : pour retrouver le salarié par id.
const userStore = useUserStore()
const { users, loading: usersLoading, error: usersError } = storeToRefs(userStore)
const salarie = computed(() => users.value.find((u) => u.id === salarieId.value) ?? null)

// Salaires : historique du salarié (filtré par salarieId).
const salaireStore = useSalaireStore()
const { salaires, loading: salairesLoading } = storeToRefs(salaireStore)
const { salairesBySalarie } = useSalaires(salaires)
const salairesSalarie = computed(() => salairesBySalarie(salarieId.value))

// Paiements : chargés une fois, regroupés en mémoire.
const paymentStore = usePaymentStore()
const { payments, loading: paymentsLoading } = storeToRefs(paymentStore)
const { listItemsByIdSalary, sumPayementDejaPayer, resteAPayerSalaire } = usePayments(payments)

const loading = computed(() => usersLoading.value || salairesLoading.value || paymentsLoading.value)

/** Total des salaires du salarié (son salaire depuis toujours). */
const totalSalaires = computed(() =>
  salairesSalarie.value.reduce((total, salaire) => total + salaire.montant, 0),
)

/** Total déjà payé (somme des paiements de tous ses salaires, depuis toujours). */
const totalDejaPaye = computed(() =>
  salairesSalarie.value.reduce((total, salaire) => total + sumPayementDejaPayer(salaire.id), 0),
)

/** Reste à payer TOTAL du salarié = somme des restes de chacun de ses salaires. */
const resteAPayerTotal = computed(() =>
  salairesSalarie.value.reduce(
    (total, salaire) => total + resteAPayerSalaire(salaire.id, salaire.montant),
    0,
  ),
)

onMounted(() => {
  userStore.loadUsers()
  salaireStore.loadSalaires()
  paymentStore.loadPayments()
})

function formatMontant(valeur: number): string {
  return valeur.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
</script>

<template>
  <FoNavbar />

  <main class="page">
    <RouterLink to="/fo/salaries" class="back-link">← Retour à la liste</RouterLink>

    <p v-if="loading" class="state">Chargement…</p>
    <p v-else-if="usersError" class="state state-error">{{ usersError }}</p>
    <p v-else-if="!salarie" class="state">Salarié introuvable.</p>

    <template v-else>
      <!-- Infos du salarié -->
      <section class="card infos">
        <h1>{{ salarie.nomComplet || salarie.nom || salarie.login }}</h1>
        <dl class="infos-grid">
          <div>
            <dt>Identifiant</dt>
            <dd>{{ salarie.login || '—' }}</dd>
          </div>
          <div>
            <dt>Genre</dt>
            <dd>{{ salarie.genre || '—' }}</dd>
          </div>
          <div>
            <dt>Poste</dt>
            <dd>{{ salarie.poste || '—' }}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{{ salarie.email || '—' }}</dd>
          </div>
          <div>
            <dt>Téléphone</dt>
            <dd>{{ salarie.telephoneMobile || salarie.telephoneBureau || '—' }}</dd>
          </div>
          <div>
            <dt>Heures / semaine</dt>
            <dd>{{ salarie.heureTravailSemaine }}</dd>
          </div>
          <div>
            <dt>Date d'embauche</dt>
            <dd>{{ salarie.dateEmbauche || '—' }}</dd>
          </div>
        </dl>
      </section>

      <!-- Totaux globaux du salarié (depuis toujours) -->
      <section class="card total-card">
        <div class="total-row">
          <span class="total-label">Total salaires</span>
          <span class="total-value">{{ formatMontant(totalSalaires) }}</span>
        </div>
        <div class="total-row">
          <span class="total-label">Total déjà payé</span>
          <span class="total-value">{{ formatMontant(totalDejaPaye) }}</span>
        </div>
        <div class="total-row">
          <span class="total-label">Reste à payer (total)</span>
          <span class="total-value">{{ formatMontant(resteAPayerTotal) }}</span>
        </div>
      </section>

      <!-- Historique salaires + paiements -->
      <section class="card">
        <h2>Historique des salaires</h2>

        <p v-if="salairesSalarie.length === 0" class="state">Aucun salaire pour ce salarié.</p>

        <article v-for="salaire in salairesSalarie" :key="salaire.id" class="salary-block">
          <header class="salary-block-header">
            <h3>#{{ refLisibleDansListe(salaire.id, salaires) }} — {{ salaire.libelle }}</h3>
            <span class="salary-meta">
              {{ salaire.dateDebut }} → {{ salaire.dateFin }} · Montant :
              {{ formatMontant(salaire.montant) }}
            </span>
          </header>

          <div class="table-wrapper">
            <table class="payment-table">
              <thead>
                <tr>
                  <th>ID paiement</th>
                  <th>Date de paiement</th>
                  <th>Méthode</th>
                  <th>Montant</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="paiement in listItemsByIdSalary(salaire.id)" :key="paiement.id">
                  <td>{{ refLisibleDansListe(paiement.id, listItemsByIdSalary(salaire.id)) }}</td>
                  <td>{{ paiement.datePaiement || '—' }}</td>
                  <td>{{ paiement.methodePaiement || '—' }}</td>
                  <td>{{ formatMontant(paiement.montant) }}</td>
                </tr>
                <tr v-if="listItemsByIdSalary(salaire.id).length === 0">
                  <td colspan="4" class="empty-row">Aucun paiement.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <footer class="salary-block-footer">
            <span class="total total-paid">
              Déjà réglé : {{ formatMontant(sumPayementDejaPayer(salaire.id)) }}
            </span>
            <span class="total total-remaining">
              Reste à payer : {{ formatMontant(resteAPayerSalaire(salaire.id, salaire.montant)) }}
            </span>
          </footer>
        </article>
      </section>
    </template>
  </main>
</template>

<style scoped>
.page {
  padding: 24px 16px;
  color: #1f1f1f;
  font-family: Arial, Helvetica, sans-serif;
}

.back-link {
  display: inline-block;
  margin-bottom: 16px;
  color: #7560b3;
  font-weight: 600;
  text-decoration: none;
}

.back-link:hover {
  text-decoration: underline;
}

.state {
  margin: 8px 0;
  color: #555555;
}

.state-error {
  color: #b42318;
}

.card {
  margin-bottom: 20px;
  padding: 16px 20px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #ffffff;
}

.infos h1 {
  margin: 0 0 12px;
  font-size: 22px;
}

.infos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px 24px;
  margin: 0;
}

.infos-grid dt {
  color: #888888;
  font-size: 12px;
  text-transform: uppercase;
}

.infos-grid dd {
  margin: 2px 0 0;
  font-size: 15px;
}

.total-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: #fff7ed;
  border-color: #fed7aa;
}

.total-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.total-label {
  font-size: 15px;
  font-weight: 600;
  color: #9a3412;
}

.total-value {
  font-size: 20px;
  font-weight: 700;
  color: #9a3412;
}

.card h2 {
  margin: 0 0 16px;
  font-size: 18px;
}

.salary-block {
  border: 1px solid #eeeeee;
  border-radius: 8px;
  margin-bottom: 16px;
  overflow: hidden;
}

.salary-block-header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 16px;
  background: #fafafa;
  border-bottom: 1px solid #eeeeee;
}

.salary-block-header h3 {
  margin: 0;
  font-size: 15px;
}

.salary-meta {
  color: #666666;
  font-size: 13px;
}

.table-wrapper {
  overflow-x: auto;
}

.payment-table {
  width: 100%;
  border-collapse: collapse;
}

.payment-table th,
.payment-table td {
  padding: 8px 16px;
  border-bottom: 1px solid #f0f0f0;
  text-align: left;
}

.payment-table th {
  font-size: 13px;
  font-weight: 600;
  color: #444444;
}

.empty-row {
  color: #999999;
  font-style: italic;
}

.salary-block-footer {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  justify-content: flex-end;
  padding: 10px 16px;
  background: #fafafa;
  border-top: 1px solid #eeeeee;
}

.total {
  font-size: 14px;
  font-weight: 600;
}

.total-paid {
  color: #166534;
}

.total-remaining {
  color: #b45309;
}
</style>
