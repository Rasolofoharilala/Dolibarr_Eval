<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'

import FoNavbar from '@/components/layout/FO-Navbar.vue'
import { useUserStore } from '@/stores/userStore'
import { useSalaireStore } from '@/stores/salaireStore'
import { useSalaires } from '@/composables/useSalaires'
import { usePaymentStore } from '@/stores/paymentStore'
import { usePayments } from '@/composables/usePayments'
import { LIBELLES_STATUT, EPSILON } from '@/utils/statutSalaire'
import type { PaymentFormPayload } from '@/view-models/PaymentFormPayload'
import { refLisibleDansListe } from '@/utils/ref'

defineOptions({ name: 'FoPayementPage' })

// Types de paiement Dolibarr disponibles (table c_paiement).
const TYPES_PAIEMENT = [
  { id: '2', libelle: 'Virement' },
  { id: '4', libelle: 'Espèces' },
  { id: '6', libelle: 'Carte bancaire' },
  { id: '7', libelle: 'Chèque' },
]

// Users : pour joindre le nom du salarié à chaque ligne de salaire.
const userStore = useUserStore()
const { users } = storeToRefs(userStore)

// Salaires : liste affichée (comme /fo/salaire, sans le formulaire).
const salaireStore = useSalaireStore()
const { salaires, loading: salairesLoading, error: salairesError } = storeToRefs(salaireStore)
const { listItemsWithSalarie: salaireItems, hasSalaires } = useSalaires(salaires, users)

// Paiements : chargés une seule fois, regroupés par salaire en mémoire.
const paymentStore = usePaymentStore()
const { payments, loading: paymentsLoading, saving } = storeToRefs(paymentStore)
const {
  listItemsByIdSalary,
  sumPayementDejaPayer,
  resteAPayerSalaire,
  verifEstPayer,
  statutPaiement,
} = usePayments(payments)

onMounted(() => {
  userStore.loadUsers()
  salaireStore.loadSalaires()
  paymentStore.loadPayments()
})

function formatMontant(valeur: number): string {
  return valeur.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// ── Formulaire « Ajouter un paiement », un état par salaire ──────────────────
type PaymentFormState = { typePaiement: string; datePaiement: string; montant: string }

const aujourdhui = new Date().toISOString().slice(0, 10)

// État de saisie indexé par salaireId (créé à la demande).
const forms = reactive<Record<number, PaymentFormState>>({})

function getForm(salaireId: number): PaymentFormState {
  if (!forms[salaireId]) {
    forms[salaireId] = { typePaiement: '4', datePaiement: aujourdhui, montant: '' }
  }
  return forms[salaireId]
}

async function ajouterPaiement(salaireId: number, montantSalaire: number) {
  const form = getForm(salaireId)

  if (!form.montant || Number(form.montant) <= 0) {
    return
  }

  // Protection : le montant saisi ne doit pas dépasser le reste à payer,
  // sinon on créerait un « déjà payé » supérieur au salaire (reste négatif).
  const reste = resteAPayerSalaire(salaireId, montantSalaire)
  if (Number(form.montant) > reste + EPSILON) {
    window.alert(
      `Le montant saisi (${formatMontant(Number(form.montant))}) dépasse le reste à payer (${formatMontant(reste)}).`,
    )
    return
  }

  const payload: PaymentFormPayload = {
    salaireId,
    typePaiement: form.typePaiement,
    datePaiement: form.datePaiement,
    montant: form.montant,
  }

  const ok = await paymentStore.createPayment(payload)
  if (ok) {
    // Réinitialise le montant, garde le type et la date pour un saisie rapide.
    form.montant = ''
  }
}

/**
 * Paie en une fois tout le reste dû sur un salaire.
 * Crée un paiement du montant restant, avec le type et la date du formulaire.
 */
async function payerToutLeReste(salaireId: number, montantSalaire: number) {
  const reste = resteAPayerSalaire(salaireId, montantSalaire)
  if (reste <= 0) {
    return
  }

  const form = getForm(salaireId)
  const payload: PaymentFormPayload = {
    salaireId,
    typePaiement: form.typePaiement,
    datePaiement: form.datePaiement,
    montant: reste.toFixed(2),
  }

  const ok = await paymentStore.createPayment(payload)
  if (ok) {
    form.montant = ''
  }
}

/** Annule (supprime) un paiement après confirmation. */
async function annulerPaiement(paymentId: number) {
  const confirme = window.confirm('Annuler ce paiement ? Cette action est définitive.')
  if (!confirme) {
    return
  }
  await paymentStore.deletePayment(paymentId)
}

// ── Édition en ligne d'un paiement existant ──────────────────────────────────
// Un seul paiement éditable à la fois : on garde son id + les valeurs en cours
// de saisie. `null` = aucune ligne en édition.
type PaymentEditState = { typePaiement: string; datePaiement: string; montant: string }

const editingPaymentId = ref<number | null>(null)
const editForm = reactive<PaymentEditState>({ typePaiement: '', datePaiement: '', montant: '' })
// Montant d'origine du paiement en cours d'édition : sert à recalculer le
// reste à payer sans compter deux fois ce paiement (protection anti-dépassement).
const montantEditionInitial = ref(0)

/** Ouvre l'édition d'une ligne en préremplissant le formulaire avec ses valeurs. */
function ouvrirEdition(paiement: {
  id: number
  typePaiementId: string
  datePaiement: string
  montant: number
}) {
  editingPaymentId.value = paiement.id
  editForm.typePaiement = paiement.typePaiementId || '4'
  editForm.datePaiement = paiement.datePaiement || aujourdhui
  editForm.montant = String(paiement.montant)
  montantEditionInitial.value = paiement.montant
}

/** Ferme l'édition sans enregistrer. */
function annulerEdition() {
  editingPaymentId.value = null
}

/** Enregistre les modifications du paiement en cours d'édition. */
async function enregistrerEdition(salaireId: number, montantSalaire: number) {
  if (editingPaymentId.value === null) {
    return
  }
  if (!editForm.montant || Number(editForm.montant) <= 0) {
    return
  }

  // Protection : le nouveau montant ne doit pas dépasser le reste à payer.
  // On exclut l'ancien montant de ce paiement du « déjà payé » (sinon on le
  // compterait deux fois), pour obtenir le maximum réellement autorisé.
  const resteHorsCePaiement =
    resteAPayerSalaire(salaireId, montantSalaire) + montantEditionInitial.value
  if (Number(editForm.montant) > resteHorsCePaiement + EPSILON) {
    window.alert(
      `Le montant saisi (${formatMontant(Number(editForm.montant))}) dépasse le reste à payer (${formatMontant(resteHorsCePaiement)}).`,
    )
    return
  }

  const payload: PaymentFormPayload = {
    salaireId,
    typePaiement: editForm.typePaiement,
    datePaiement: editForm.datePaiement,
    montant: editForm.montant,
  }

  const ok = await paymentStore.updatePayment(editingPaymentId.value, payload)
  if (ok) {
    editingPaymentId.value = null
  }
}
</script>

<template>
  <FoNavbar />

  <div class="payment-page">
    <section class="salary-list">
      <h1>Paiements des salaires</h1>

      <p v-if="salairesLoading || paymentsLoading" class="state">Chargement…</p>
      <p v-else-if="salairesError" class="state state-error">{{ salairesError }}</p>
      <p v-else-if="!hasSalaires" class="state">Aucun salaire trouvé.</p>

      <div v-else class="salary-cards">
        <article v-for="salaire in salaireItems" :key="salaire.id" class="salary-card">
          <header class="salary-card-header">
            <h2>#{{ refLisibleDansListe(salaire.id, salaireItems) }} — {{ salaire.libelle }}</h2>
            <span class="salary-meta">
              {{ salaire.salarieNom || salaire.salarieId }} · Montant :
              {{ formatMontant(salaire.montant) }}
            </span>
          </header>

          <div class="table-wrapper">
            <table class="payment-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Date de paiement</th>
                  <th>Méthode de paiement</th>
                  <th>Montant</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="paiement in listItemsByIdSalary(salaire.id)" :key="paiement.id">
                  <td>{{ refLisibleDansListe(paiement.id, listItemsByIdSalary(salaire.id)) }}</td>

                  <!-- Mode ÉDITION de cette ligne -->
                  <template v-if="editingPaymentId === paiement.id">
                    <td>
                      <input v-model="editForm.datePaiement" type="date" aria-label="Date" />
                    </td>
                    <td>
                      <select v-model="editForm.typePaiement" aria-label="Type de paiement">
                        <option v-for="type in TYPES_PAIEMENT" :key="type.id" :value="type.id">
                          {{ type.libelle }}
                        </option>
                      </select>
                    </td>
                    <td>
                      <input
                        v-model="editForm.montant"
                        type="number"
                        step="0.01"
                        min="0"
                        aria-label="Montant"
                        class="edit-montant"
                      />
                    </td>
                    <td class="row-actions">
                      <button
                        type="button"
                        class="save-btn"
                        :disabled="saving"
                        @click="enregistrerEdition(salaire.id, salaire.montant)"
                      >
                        {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
                      </button>
                      <button
                        type="button"
                        class="cancel-btn"
                        :disabled="saving"
                        @click="annulerEdition"
                      >
                        Annuler
                      </button>
                    </td>
                  </template>

                  <!-- Mode LECTURE -->
                  <template v-else>
                    <td>{{ paiement.datePaiement || '—' }}</td>
                    <td>{{ paiement.methodePaiement || '—' }}</td>
                    <td>{{ formatMontant(paiement.montant) }}</td>
                    <td class="row-actions">
                      <button
                        type="button"
                        class="edit-btn"
                        :disabled="saving || editingPaymentId !== null"
                        @click="ouvrirEdition(paiement)"
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        class="cancel-btn"
                        :disabled="saving || editingPaymentId !== null"
                        @click="annulerPaiement(paiement.id)"
                      >
                        Annuler
                      </button>
                    </td>
                  </template>
                </tr>

                <tr v-if="listItemsByIdSalary(salaire.id).length === 0">
                  <td colspan="5" class="empty-row">Aucun paiement.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <footer class="salary-card-footer">
            <span
              class="status-badge"
              :class="`status-${statutPaiement(salaire.id, salaire.montant)}`"
            >
              {{ LIBELLES_STATUT[statutPaiement(salaire.id, salaire.montant)] }}
            </span>
            <span class="total total-paid">
              Déjà réglé : {{ formatMontant(sumPayementDejaPayer(salaire.id)) }}
            </span>
            <span class="total total-remaining">
              Reste à payer : {{ formatMontant(resteAPayerSalaire(salaire.id, salaire.montant)) }}
            </span>
          </footer>

          <form
            v-if="!verifEstPayer(salaire.id, salaire.montant)"
            class="payment-form"
            @submit.prevent="ajouterPaiement(salaire.id, salaire.montant)"
          >
            <select v-model="getForm(salaire.id).typePaiement" aria-label="Type de paiement">
              <option v-for="type in TYPES_PAIEMENT" :key="type.id" :value="type.id">
                {{ type.libelle }}
              </option>
            </select>

            <input
              v-model="getForm(salaire.id).datePaiement"
              type="date"
              aria-label="Date de paiement"
            />

            <input
              v-model="getForm(salaire.id).montant"
              type="number"
              step="0.01"
              min="0"
              placeholder="Montant"
              aria-label="Montant"
            />

            <button type="submit" :disabled="saving">
              {{ saving ? 'Ajout…' : 'Ajouter un paiement' }}
            </button>

            <button
              type="button"
              class="pay-all-btn"
              :disabled="saving"
              @click="payerToutLeReste(salaire.id, salaire.montant)"
            >
              Payer tout le reste ({{
                formatMontant(resteAPayerSalaire(salaire.id, salaire.montant))
              }})
            </button>
          </form>
        </article>
      </div>
    </section>
  </div>
  <div>
    <p>Liste des salaires pour le mois et les salaires inserer</p>
  </div>
</template>

<style scoped>
.payment-page {
  color: #1f1f1f;
  font-family: Arial, Helvetica, sans-serif;
}

.salary-list {
  padding: 24px;
}

.salary-list h1 {
  margin: 0 0 16px;
  font-size: 24px;
}

.state {
  margin: 0;
  color: #555555;
}

.state-error {
  color: #b42318;
}

.salary-cards {
  display: grid;
  gap: 20px;
}

.salary-card {
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #ffffff;
  overflow: hidden;
}

.salary-card-header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid #eeeeee;
  background: #fafafa;
}

.salary-card-header h2 {
  margin: 0;
  font-size: 16px;
}

.salary-meta {
  color: #666666;
  font-size: 14px;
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

.salary-card-footer {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  justify-content: flex-end;
  padding: 12px 16px;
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

/* Badge de statut à 3 états (payé / partiel / non payé), style Dolibarr. */
.status-badge {
  margin-right: auto;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
}

.status-paye {
  background: #dcfce7;
  color: #166534;
}

.status-partiel {
  background: #fef3c7;
  color: #92400e;
}

.status-non_paye {
  background: #fee2e2;
  color: #b42318;
}

.payment-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid #eeeeee;
}

.payment-form select,
.payment-form input {
  height: 34px;
  padding: 4px 8px;
  border: 1px solid #d7d7d7;
  border-radius: 6px;
  font-size: 14px;
}

.payment-form input[type='number'] {
  width: 120px;
}

.payment-form button {
  height: 34px;
  padding: 0 16px;
  border: 0;
  border-radius: 6px;
  background: #7560b3;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.payment-form button:hover:not(:disabled) {
  background: #6652a4;
}

.payment-form button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Bouton « Payer tout le reste » : distinct du bouton d'ajout (vert). */
.payment-form button.pay-all-btn {
  background: #166534;
}

.payment-form button.pay-all-btn:hover:not(:disabled) {
  background: #14532d;
}

/* Bouton « Annuler » sur une ligne de paiement. */
.cancel-btn {
  padding: 4px 12px;
  border: 1px solid #b42318;
  border-radius: 6px;
  background: #ffffff;
  color: #b42318;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.cancel-btn:hover:not(:disabled) {
  background: #fef2f2;
}

.cancel-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Actions d'une ligne de paiement (Modifier / Annuler / Enregistrer). */
.row-actions {
  display: flex;
  gap: 8px;
  white-space: nowrap;
}

/* Bouton « Modifier » (bascule la ligne en édition). */
.edit-btn {
  padding: 4px 12px;
  border: 1px solid #7560b3;
  border-radius: 6px;
  background: #ffffff;
  color: #7560b3;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.edit-btn:hover:not(:disabled) {
  background: #f3effc;
}

.edit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Bouton « Enregistrer » (valide l'édition en ligne). */
.save-btn {
  padding: 4px 12px;
  border: 0;
  border-radius: 6px;
  background: #166534;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.save-btn:hover:not(:disabled) {
  background: #14532d;
}

.save-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Champs de saisie en ligne (édition d'un paiement dans le tableau). */
.payment-table input,
.payment-table select {
  height: 30px;
  padding: 2px 6px;
  border: 1px solid #d7d7d7;
  border-radius: 6px;
  font-size: 13px;
}

.payment-table input.edit-montant {
  width: 100px;
}
</style>
