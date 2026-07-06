<script setup lang="ts">
import { onMounted, ref } from 'vue'

import FoNavbar from '@/components/layout/FO-Navbar.vue'
import { storeToRefs } from 'pinia'
import { useUserStore } from '@/stores/userStore'
import { useUsers } from '@/composables/useUsers'
import { useSalaireStore } from '@/stores/salaireStore'
import { useSalaires } from '@/composables/useSalaires'
import { usePaymentStore } from '@/stores/paymentStore'
import { usePayments } from '@/composables/usePayments'
import { LIBELLES_STATUT } from '@/utils/statutSalaire'
import { refLisibleDansListe } from '@/utils/ref'

import type { SalaireFormPayload } from '@/view-models/SalaireFormPayload'

// Store users : chargement + liste des salariés.
const userStore = useUserStore()
const { users } = storeToRefs(userStore)

// Composable : on lui passe les users pour dériver les options du sélecteur.
const { options: salarieOptions } = useUsers(users)

// Store salaires : chargement + état brut à afficher.
const salaireStore = useSalaireStore()
const { salaires, loading: salairesLoading, error: salairesError } = storeToRefs(salaireStore)

// Store paiements : sert à recalculer le STATUT RÉEL de chaque salaire.
// Le champ `paye` de Dolibarr est un drapeau figé : il ne se recalcule pas
// quand on modifie le montant d'un salaire ou un paiement. On dérive donc le
// statut des montants payés (comme la page Paiement), pour qu'il reste juste
// après toute mise à jour.
const paymentStore = usePaymentStore()
const { payments } = storeToRefs(paymentStore)
const { statutPaiement, verifEstPayer } = usePayments(payments)

// Composable : logique métier salaires. On passe aussi les users (déjà chargés)
// pour joindre le nom du salarié à chaque ligne (colonne venant du fk_user), et
// le prédicat d'état payé RÉEL (recalculé depuis les paiements) pour que le
// filtre « État » reste juste après toute mise à jour.
const { hasSalaires, filtres, salairesFiltres, reinitialiserFiltres } = useSalaires(
  salaires,
  users,
  verifEstPayer,
)

onMounted(() => {
  userStore.loadUsers()
  salaireStore.loadSalaires()
  paymentStore.loadPayments()
})

defineOptions({ name: 'FoSalairePage' })

function formatInputDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getFirstDayOfMonth(date: Date) {
  return formatInputDate(new Date(date.getFullYear(), date.getMonth(), 1))
}

function getLastDayOfMonth(date: Date) {
  return formatInputDate(new Date(date.getFullYear(), date.getMonth() + 1, 0))
}

const today = formatInputDate(new Date())

const salarie = ref('')
const libelle = ref('Salaire')
const dateDebut = ref(getFirstDayOfMonth(new Date()))
const dateFin = ref(getLastDayOfMonth(new Date()))
const montant = ref('')
const commentaires = ref('')

// Id du salaire en cours d'édition (null = création d'un nouveau salaire).
// Quand renseigné, le formulaire du haut modifie ce salaire au lieu d'en créer un.
const editingSalaireId = ref<number | null>(null)

const enregistrerPaiement = ref(false)
const modeReglement = ref('')
const datePaiement = ref(today)
const dateValeur = ref(today)
const classementAuto = ref(true)

function setLastSalaryAmount() {
  montant.value = montant.value || '0.00'
}

function setDatePaiementToToday() {
  datePaiement.value = today
}

function setDateValeurToToday() {
  dateValeur.value = today
}

async function enregistrer(): Promise<boolean> {
  if (!salarie.value) {
    console.error('Veuillez sélectionner un salarié')
    return false
  }

  if (!montant.value) {
    console.error('Veuillez saisir un montant')
    return false
  }

  const salairePayload: SalaireFormPayload = {
    salarie: salarie.value,
    libelle: libelle.value,
    dateDebut: dateDebut.value,
    dateFin: dateFin.value,
    montant: montant.value,
    commentaires: commentaires.value,
  }

  console.log('Salaire payload: ', salairePayload)

  // En édition : PUT sur le salaire sélectionné, puis on quitte le mode édition.
  // Sinon : création (POST). La logique d'écriture (+ rechargement) vit dans le store.
  if (editingSalaireId.value !== null) {
    const ok = await salaireStore.updateSalaire(editingSalaireId.value, salairePayload)
    if (ok) {
      // Le montant a pu changer → le statut (déduit des paiements) doit être
      // recalculé : on recharge les paiements pour rafraîchir la colonne Statut.
      await paymentStore.loadPayments()
      annuler()
    }
    return ok
  }

  return salaireStore.createSalaire(salairePayload)
}

/**
 * Passe le formulaire du haut en mode ÉDITION : préremplit les champs avec le
 * salaire cliqué et remonte la page vers le formulaire.
 *
 * On repart du model `Salaire` COMPLET (retrouvé par id dans le store), car la
 * ligne du tableau (`SalaireListItemWithSalarie`) ne porte pas les commentaires.
 */
function modifierSalaire(salaireId: number) {
  const salaire = salaires.value.find((s) => s.id === salaireId)
  if (!salaire) {
    return
  }

  editingSalaireId.value = salaire.id
  salarie.value = String(salaire.salarieId)
  libelle.value = salaire.libelle
  dateDebut.value = salaire.dateDebut
  dateFin.value = salaire.dateFin
  montant.value = String(salaire.montant)
  commentaires.value = salaire.commentaires ?? ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

/** Supprime un salaire après confirmation, puis quitte l'édition si c'était lui. */
async function supprimerSalaire(salaireId: number) {
  const confirme = window.confirm('Supprimer ce salaire ? Cette action est définitive.')
  if (!confirme) {
    return
  }

  const ok = await salaireStore.deleteSalaire(salaireId)
  if (ok && editingSalaireId.value === salaireId) {
    annuler()
  }
}

async function enregistrerEtNouveau() {
  const ok = await enregistrer()

  if (!ok) {
    return
  }

  montant.value = ''
  commentaires.value = ''
  enregistrerPaiement.value = false
  modeReglement.value = ''
  datePaiement.value = today
  dateValeur.value = today
  classementAuto.value = true
}

function annuler() {
  editingSalaireId.value = null
  salarie.value = ''
  libelle.value = 'Salaire'
  dateDebut.value = getFirstDayOfMonth(new Date())
  dateFin.value = getLastDayOfMonth(new Date())
  montant.value = ''
  commentaires.value = ''
  enregistrerPaiement.value = false
  modeReglement.value = ''
  datePaiement.value = today
  dateValeur.value = today
  classementAuto.value = true
}
</script>

<template>
  <FoNavbar />

  <div class="salary-page">
    <p v-if="editingSalaireId !== null" class="edit-banner">
      Modification du salaire #{{ editingSalaireId }} — cliquez sur ANNULER pour revenir à la
      création.
    </p>

    <form class="salary-form" @submit.prevent="enregistrer">
      <div class="form-section">
        <div class="form-row">
          <div class="label-cell">
            <label for="salarie">Salarié</label>
          </div>

          <div class="field-cell employee-field">
            <select id="salarie" v-model="salarie" name="salarie">
              <option value="">Sélectionner un salarié</option>

              <option v-for="option in salarieOptions" :key="option.id" :value="String(option.id)">
                {{ option.libelle }}
              </option>
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="label-cell">
            <label for="libelle">Libellé</label>
          </div>

          <div class="field-cell">
            <input id="libelle" v-model="libelle" name="libelle" type="text" />
          </div>
        </div>

        <div class="form-row">
          <div class="label-cell">
            <label for="date-debut">Date de début</label>
          </div>

          <div class="field-cell inline-field">
            <input
              id="date-debut"
              v-model="dateDebut"
              name="date-debut"
              class="date-input"
              type="date"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="label-cell">
            <label for="date-fin">Date de fin</label>
          </div>

          <div class="field-cell inline-field">
            <input id="date-fin" v-model="dateFin" name="date-fin" class="date-input" type="date" />
          </div>
        </div>

        <div class="form-row">
          <div class="label-cell">
            <label for="montant">Montant</label>
          </div>

          <div class="field-cell inline-field">
            <input
              id="montant"
              v-model="montant"
              name="montant"
              class="amount-input"
              type="number"
              step="0.01"
              min="0"
            />

            <a href="#" class="helper-link" @click.prevent="setLastSalaryAmount">
              Définir sur le montant du dernier salaire
            </a>
          </div>
        </div>

        <div class="form-row comments-row">
          <div class="label-cell">
            <label for="commentaires" class="normal-label">Commentaires</label>
          </div>

          <div class="field-cell">
            <textarea id="commentaires" v-model="commentaires" name="commentaires"></textarea>
          </div>
        </div>
      </div>

      <div class="form-section payment-section">
        <div class="form-row">
          <div class="label-cell">
            <label for="enregistrer-paiement" class="normal-label">
              Enregistrez également le paiement
            </label>
          </div>

          <div class="field-cell">
            <input
              id="enregistrer-paiement"
              v-model="enregistrerPaiement"
              name="enregistrer-paiement"
              type="checkbox"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="label-cell">
            <label for="mode-reglement">Mode de règlement</label>
          </div>

          <div class="field-cell payment-mode">
            <select id="mode-reglement" v-model="modeReglement" name="mode-reglement">
              <option value=""></option>
              <option value="cash">Espèces</option>
              <option value="bank">Virement bancaire</option>
              <option value="cheque">Chèque</option>
            </select>
          </div>
        </div>

        <template v-if="enregistrerPaiement">
          <div class="form-row">
            <div class="label-cell">
              <label for="date-paiement">Date paiement</label>
            </div>

            <div class="field-cell inline-field">
              <input
                id="date-paiement"
                v-model="datePaiement"
                name="date-paiement"
                class="date-input"
                type="date"
              />

              <a href="#" class="helper-link" @click.prevent="setDatePaiementToToday">
                Maintenant
              </a>
            </div>
          </div>

          <div class="form-row">
            <div class="label-cell">
              <label for="date-valeur" class="normal-label">Date valeur</label>
            </div>

            <div class="field-cell inline-field">
              <input
                id="date-valeur"
                v-model="dateValeur"
                name="date-valeur"
                class="date-input"
                type="date"
              />

              <a href="#" class="helper-link" @click.prevent="setDateValeurToToday"> Maintenant </a>
            </div>
          </div>
        </template>
      </div>

      <div class="form-section footer-section">
        <div v-if="enregistrerPaiement" class="auto-paid">
          <input
            id="classement-auto"
            v-model="classementAuto"
            name="classement-auto"
            type="checkbox"
          />

          <label for="classement-auto">
            Classez automatiquement le salaire comme «payé» lorsque le paiement est entièrement
            effectué.
          </label>
        </div>

        <div class="actions">
          <button type="submit">
            {{ editingSalaireId !== null ? 'METTRE À JOUR' : 'ENREGISTRER' }}
          </button>

          <button
            v-if="editingSalaireId === null"
            type="button"
            @click="enregistrerEtNouveau"
          >
            ENREGISTRER ET NOUVEAU
          </button>

          <button type="button" @click="annuler">ANNULER</button>
        </div>
      </div>
    </form>

    <section class="salary-list">
      <div class="salary-list-header">
        <h1>Liste des salaires</h1>
      </div>

      <!-- Filtre multi-critères -->
      <div class="salary-filters" aria-label="Filtres salaires">
        <label class="filter-field">
          <span>Ref</span>
          <input v-model="filtres.ref" type="search" placeholder="ID" />
        </label>

        <label class="filter-field">
          <span>Libellé</span>
          <input v-model="filtres.libelle" type="search" placeholder="Libellé" />
        </label>

        <label class="filter-field">
          <span>Salarié</span>
          <input v-model="filtres.salarie" type="search" placeholder="Nom du salarié" />
        </label>

        <div class="filter-field range">
          <span>Date début</span>
          <div class="range-inputs">
            <input v-model="filtres.dateDebutDu" type="date" aria-label="Date début du" />
            <input v-model="filtres.dateDebutAu" type="date" aria-label="Date début au" />
          </div>
        </div>

        <div class="filter-field range">
          <span>Date fin</span>
          <div class="range-inputs">
            <input v-model="filtres.dateFinDu" type="date" aria-label="Date fin du" />
            <input v-model="filtres.dateFinAu" type="date" aria-label="Date fin au" />
          </div>
        </div>

        <div class="filter-field range">
          <span>Montant</span>
          <div class="range-inputs">
            <input
              v-model="filtres.montantMin"
              type="number"
              step="0.01"
              placeholder="Min"
              aria-label="Montant min"
            />
            <input
              v-model="filtres.montantMax"
              type="number"
              step="0.01"
              placeholder="Max"
              aria-label="Montant max"
            />
          </div>
        </div>

        <label class="filter-field">
          <span>État</span>
          <select v-model="filtres.etat">
            <option value="tous">Tous</option>
            <option value="paye">Payé</option>
            <option value="attente">En attente</option>
          </select>
        </label>

        <button type="button" class="filter-reset" @click="reinitialiserFiltres">
          Réinitialiser
        </button>
      </div>

      <p v-if="salairesLoading" class="state">Chargement des salaires...</p>
      <p v-else-if="salairesError" class="state state-error">{{ salairesError }}</p>
      <p v-else-if="!hasSalaires" class="state">Aucun salaire trouvé.</p>
      <p v-else-if="salairesFiltres.length === 0" class="state">
        Aucun salaire ne correspond aux filtres.
      </p>

      <div v-else class="table-wrapper">
        <table class="salary-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Libellé</th>
              <th>Salarié</th>
              <th>Montant</th>
              <th>Date début</th>
              <th>Date fin</th>
              <th>Statut</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="salaire in salairesFiltres" :key="salaire.id">
              <td>{{ refLisibleDansListe(salaire.id, salaires) }}</td>
              <td>{{ salaire.libelle }}</td>
              <td>{{ salaire.salarieNom || salaire.salarieId }}</td>
              <td>{{ salaire.montant }}</td>
              <td>{{ salaire.dateDebut }}</td>
              <td>{{ salaire.dateFin }}</td>
              <td>
                <span
                  class="status-badge"
                  :class="`status-${statutPaiement(salaire.id, salaire.montant)}`"
                >
                  {{ LIBELLES_STATUT[statutPaiement(salaire.id, salaire.montant)] }}
                </span>
              </td>
              <td class="salaire-actions">
                <button type="button" class="edit-salaire-btn" @click="modifierSalaire(salaire.id)">
                  Modifier
                </button>
                <button
                  type="button"
                  class="delete-salaire-btn"
                  :disabled="salairesLoading"
                  @click="supprimerSalaire(salaire.id)"
                >
                  Supprimer
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.salary-page {
  color: #1f1f1f;
  font-family: Arial, Helvetica, sans-serif;
}

.state {
  margin: 0;
  color: #555555;
}

.state-error {
  color: #b42318;
}

.table-wrapper {
  overflow-x: auto;
}

.salary-list {
  padding: 24px;
}

.salary-list-header h1 {
  margin: 0 0 12px;
  font-size: 24px;
}

/* Filtre multi-critères */
.salary-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 16px;
  padding: 16px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #fafafa;
}

.filter-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  color: #444444;
}

.filter-field > span {
  font-weight: 600;
}

.filter-field input,
.filter-field select {
  height: 32px;
  padding: 4px 8px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #ffffff;
  color: #333333;
  font-size: 13px;
}

.range-inputs {
  display: flex;
  gap: 6px;
}

.range-inputs input {
  width: 120px;
}

.filter-reset {
  height: 32px;
  padding: 0 14px;
  border: 1px solid #7560b3;
  border-radius: 6px;
  background: #ffffff;
  color: #7560b3;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.filter-reset:hover {
  background: #f3effc;
}

.salary-table {
  width: 100%;
  border-collapse: collapse;
  background: #ffffff;
}

.salary-table th,
.salary-table td {
  padding: 10px 12px;
  border-bottom: 1px solid #e5e5e5;
  text-align: left;
}

.salary-table th {
  font-size: 14px;
  font-weight: 600;
}

.edit-banner {
  margin: 0;
  padding: 12px 24px;
  background: #fef3c7;
  color: #92400e;
  font-size: 15px;
  font-weight: 600;
  border-bottom: 1px solid #fcd34d;
}

.edit-salaire-btn {
  padding: 6px 14px;
  border: 1px solid #7560b3;
  border-radius: 6px;
  background: #ffffff;
  color: #7560b3;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.edit-salaire-btn:hover {
  background: #f3effc;
}

/* Badge de statut à 3 états (recalculé depuis les paiements), style Dolibarr. */
.status-badge {
  display: inline-block;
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

.salaire-actions {
  display: flex;
  gap: 8px;
  white-space: nowrap;
}

.delete-salaire-btn {
  padding: 6px 14px;
  border: 1px solid #b42318;
  border-radius: 6px;
  background: #ffffff;
  color: #b42318;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.delete-salaire-btn:hover:not(:disabled) {
  background: #fef2f2;
}

.delete-salaire-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.salary-form {
  border-top: 1px solid #c9c9c9;
}

.form-section {
  padding: 24px 24px 28px;
  border-bottom: 1px solid #c9c9c9;
}

.form-row {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  align-items: center;
  margin-bottom: 12px;
}

.comments-row {
  align-items: start;
}

.label-cell label {
  color: #2d001f;
  font-size: 18px;
  font-weight: 700;
}

.label-cell .normal-label {
  color: #000000;
  font-weight: 400;
  line-height: 1.4;
}

.field-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.inline-field {
  flex-wrap: wrap;
}

input,
select,
textarea {
  box-sizing: border-box;
  border: 1px solid #d7d7d7;
  border-radius: 6px;
  background: #ffffff;
  color: #000000;
  font-size: 20px;
}

input,
select {
  height: 36px;
  padding: 4px 8px;
}

select {
  width: 375px;
}

textarea {
  width: min(637px, 100%);
  min-height: 82px;
  padding: 8px;
  resize: vertical;
}

input[type='checkbox'] {
  width: 18px;
  height: 18px;
  padding: 0;
  accent-color: #1683f7;
}

.date-input {
  width: 132px;
  text-align: center;
}

.amount-input {
  width: 125px;
}

#libelle {
  width: min(375px, 100%);
}

.field-icon {
  color: #8c6838;
  font-size: 18px;
}

.bank-icon {
  color: #111111;
  font-size: 17px;
}

.info-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  background: #bdbdbd;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
}

.helper-link {
  color: #566199;
  font-size: 15px;
  text-decoration: none;
}

.payment-mode select {
  width: 218px;
}

.footer-section {
  display: grid;
  gap: 24px;
  justify-content: center;
  padding-top: 36px;
}

.auto-paid {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #999999;
  font-size: 18px;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 24px;
  flex-wrap: wrap;
}

.actions button {
  min-width: 173px;
  height: 42px;
  border: 0;
  border-radius: 4px;
  background: #7560b3;
  color: #ffffff;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
}

.actions button:hover {
  background: #6652a4;
}

.salary-list {
  padding: 24px;
}

.salary-list h1 {
  margin: 0 0 12px;
  font-size: 24px;
}

@media (max-width: 720px) {
  .form-row {
    grid-template-columns: 1fr;
    gap: 6px;
  }

  select {
    width: 100%;
  }

  .payment-mode select {
    width: 100%;
  }

  .footer-section {
    justify-content: stretch;
  }

  .auto-paid {
    align-items: start;
  }

  .actions {
    justify-content: stretch;
  }

  .actions button {
    width: 100%;
  }
}
</style>
