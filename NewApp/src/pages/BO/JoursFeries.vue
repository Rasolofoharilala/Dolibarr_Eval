<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'

import BoNavbar from '@/components/layout/BO-Navbar.vue'
import { useJourFerieStore } from '@/stores/jourFerieStore'
import { useJourFerieForm } from '@/composables/useJourFerieForm'
import type { JourFerie } from '@/models/JourFerie'

const store = useJourFerieStore()
const { joursFeries, loading, saving, error } = storeToRefs(store)

const form = useJourFerieForm()

onMounted(() => {
  store.loadJoursFeries()
})

defineOptions({ name: 'BoJoursFeriesPage' })

async function enregistrer() {
  if (!form.isValid()) {
    return
  }

  const ok = form.isEditing.value
    ? await store.updateJourFerie(form.editingId.value as number, form.toForm())
    : await store.createJourFerie(form.toForm())

  if (ok) {
    form.reset()
  }
}

function modifier(jour: JourFerie) {
  form.fillFrom(jour)
}

async function supprimer(jour: JourFerie) {
  await store.deleteJourFerie(jour.id)

  // Si on éditait justement cette ligne, on remet le formulaire à zéro.
  if (form.editingId.value === jour.id) {
    form.reset()
  }
}
</script>

<template>
  <BoNavbar />

  <main class="page">
    <header class="page-header">
      <h1>Jours fériés</h1>
    </header>

    <p v-if="error" class="state state-error">{{ error }}</p>

    <!-- Formulaire création / édition -->
    <section class="form-block">
      <h2>{{ form.isEditing.value ? 'Modifier un jour férié' : 'Nouveau jour férié' }}</h2>

      <form class="form" @submit.prevent="enregistrer">
        <label class="field">
          <span>Libellé</span>
          <input v-model="form.libelle.value" type="text" />
        </label>

        <label class="field">
          <span>Date début</span>
          <input v-model="form.dateDebut.value" type="date" />
        </label>

        <label class="field">
          <span>Date fin</span>
          <input v-model="form.dateFin.value" type="date" />
        </label>

        <label class="field field-inline">
          <input v-model="form.remunere.value" type="checkbox" />
          <span>Rémunéré</span>
        </label>

        <div class="actions">
          <button type="submit" :disabled="saving">
            {{ form.isEditing.value ? 'Modifier' : 'Créer' }}
          </button>
          <button v-if="form.isEditing.value" type="button" @click="form.reset()">Annuler</button>
        </div>
      </form>
    </section>

    <!-- Tableau -->
    <p v-if="loading" class="state">Chargement...</p>

    <div v-else class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Libellé</th>
            <th>Date début</th>
            <th>Date fin</th>
            <th>Rémunéré</th>
            <th>Date création</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="jour in joursFeries" :key="jour.id">
            <td>{{ jour.id }}</td>
            <td>{{ jour.libelle }}</td>
            <td>{{ jour.dateDebut }}</td>
            <td>{{ jour.dateFin }}</td>
            <td>{{ jour.remunere ? 'Oui' : 'Non' }}</td>
            <td>{{ jour.dateCreation }}</td>
            <td class="row-actions">
              <button type="button" @click="modifier(jour)">Modifier</button>
              <button type="button" class="danger" @click="supprimer(jour)">Supprimer</button>
            </td>
          </tr>
          <tr v-if="joursFeries.length === 0">
            <td colspan="7" class="empty">Aucun jour férié.</td>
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
  margin: 8px 0;
  color: #555555;
}

.state-error {
  color: #b42318;
}

.form-block {
  margin-bottom: 28px;
  padding: 16px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #ffffff;
  max-width: 720px;
}

.form-block h2 {
  margin: 0 0 12px;
  font-size: 18px;
}

.form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  align-items: end;
}

.field {
  display: grid;
  gap: 6px;
  color: #333333;
  font-size: 14px;
}

.field-inline {
  grid-auto-flow: column;
  justify-content: start;
  align-items: center;
  gap: 8px;
}

.field input[type='text'],
.field input[type='date'] {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  color: #333333;
  font-size: 14px;
}

.field input[type='checkbox'] {
  width: 18px;
  height: 18px;
}

.actions {
  grid-column: 1 / -1;
  display: flex;
  gap: 12px;
}

.actions button,
.row-actions button {
  padding: 8px 14px;
  border: 0;
  border-radius: 6px;
  background: #7560b3;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.actions button:disabled {
  opacity: 0.6;
  cursor: default;
}

.row-actions {
  display: flex;
  gap: 8px;
}

.row-actions .danger {
  background: #b42318;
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
</style>
