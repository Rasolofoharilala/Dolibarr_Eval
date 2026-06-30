<script setup lang="ts">
import { ref } from 'vue'

import FoNavbar from '@/components/layout/FO-Navbar.vue'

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

const dateDebut = ref(getFirstDayOfMonth(new Date()))
const dateFin = ref(getLastDayOfMonth(new Date()))
const montant = ref('')
const datePaiement = ref(today)
const dateValeur = ref(today)

function setLastSalaryAmount() {
  montant.value = montant.value || '0.00'
}
</script>

<template>
  <FoNavbar />

  <div class="salary-page">
    <div class="salary-form">
      <div class="form-section">
        <div class="form-row">
          <div class="label-cell">
            <label for="salarie">Salari&eacute;</label>
          </div>
          <div class="field-cell employee-field">
            <span class="field-icon" aria-hidden="true">●</span>
            <select id="salarie" name="salarie">
              <option value="superadmin">SuperAdmin</option>
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="label-cell">
            <label for="libelle">Libell&eacute;</label>
          </div>
          <div class="field-cell">
            <input id="libelle" name="libelle" type="text" value="Salaire" />
          </div>
        </div>

        <div class="form-row">
          <div class="label-cell">
            <label for="date-debut">Date de d&eacute;but</label>
          </div>
          <div class="field-cell inline-field">
            <input id="date-debut" v-model="dateDebut" name="date-debut" class="date-input" type="date" />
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
            <input id="montant" v-model="montant" name="montant" class="amount-input" type="number" step="0.01" min="0" />
            <a href="#" class="helper-link" @click.prevent="setLastSalaryAmount">
              D&eacute;finir sur le montant du dernier salaire
            </a>
          </div>
        </div>

        <div class="form-row comments-row">
          <div class="label-cell">
            <label for="commentaires">Commentaires</label>
          </div>
          <div class="field-cell">
            <textarea id="commentaires" name="commentaires"></textarea>
          </div>
        </div>
      </div>

      <div class="form-section payment-section">
        <div class="form-row">
          <div class="label-cell">
            <label for="enregistrer-paiement" class="normal-label">Enregistrez &eacute;galement le paiement</label>
          </div>
          <div class="field-cell">
            <input id="enregistrer-paiement" name="enregistrer-paiement" type="checkbox" checked />
          </div>
        </div>

        <div class="form-row">
          <div class="label-cell">
            <label for="mode-reglement">Mode de r&egrave;glement</label>
          </div>
          <div class="field-cell payment-mode">
            <span class="bank-icon" aria-hidden="true">▰</span>
            <select id="mode-reglement" name="mode-reglement">
              <option value=""></option>
            </select>
            <span class="info-icon" aria-hidden="true">i</span>
          </div>
        </div>

        <div class="form-row">
          <div class="label-cell">
            <label for="date-paiement">Date paiement</label>
          </div>
          <div class="field-cell inline-field">
            <input id="date-paiement" v-model="datePaiement" name="date-paiement" class="date-input" type="date" />
          </div>
        </div>

        <div class="form-row">
          <div class="label-cell">
            <label for="date-valeur" class="normal-label">Date valeur</label>
          </div>
          <div class="field-cell inline-field">
            <input id="date-valeur" v-model="dateValeur" name="date-valeur" class="date-input" type="date" />
          </div>
        </div>
      </div>

      <div class="form-section footer-section">
        <div class="auto-paid">
          <input id="classement-auto" name="classement-auto" type="checkbox" checked />
          <label for="classement-auto">
            Classez automatiquement le salaire comme &laquo;pay&eacute;&raquo; lorsque le paiement est enti&egrave;rement effectu&eacute;.
          </label>
        </div>

        <div class="actions">
          <button type="button">ENREGISTRER</button>
        </div>
      </div>
    </div>

    <div class="salary-list">
      <div>
        <h1>Liste des salaires</h1>
      </div>
      <div>
        <p>Filtre multi critaire</p>
      </div>
      <div>
        <p></p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.salary-page {
  color: #1f1f1f;
  font-family: Arial, Helvetica, sans-serif;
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

.calendar-icon {
  color: #5f5b8d;
  font-size: 13px;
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
  gap: 12px;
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

  .footer-section {
    justify-content: stretch;
  }

  .auto-paid {
    align-items: start;
  }
}
</style>
