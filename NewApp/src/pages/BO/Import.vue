<script setup lang="ts">
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'

import BoNavbar from '@/components/layout/BO-Navbar.vue'
import { useImportStore, type ImportFiles } from '@/stores/importStore'

defineOptions({ name: 'BoImportPage' })

// L'orchestration (ordre, correspondances, logs) vit dans le store.
const importStore = useImportStore()
const { running, error, logs } = storeToRefs(importStore)

// Fichiers choisis par l'utilisateur via les inputs.
const employesCsv = ref<File | null>(null)
const salairesCsv = ref<File | null>(null)
const images = ref<File[]>([])

/** Coché = on saute l'import des images lors de l'import global. */
const sansImages = ref(false)

/** Regroupe les fichiers courants pour les passer au store. */
function currentFiles(): ImportFiles {
  return {
    employesCsv: employesCsv.value,
    salairesCsv: salairesCsv.value,
    images: images.value,
  }
}

function onEmployesChange(event: Event) {
  employesCsv.value = (event.target as HTMLInputElement).files?.[0] ?? null
}

function onSalairesChange(event: Event) {
  salairesCsv.value = (event.target as HTMLInputElement).files?.[0] ?? null
}

function onImagesChange(event: Event) {
  images.value = Array.from((event.target as HTMLInputElement).files ?? [])
}

const imagesLabel = computed(() =>
  images.value.length === 0 ? 'Aucune image' : `${images.value.length} image(s) sélectionnée(s)`,
)

function importerTout() {
  importStore.clearLogs()
  importStore.importAll(currentFiles(), sansImages.value)
}

function importerUsers() {
  importStore.clearLogs()
  importStore.importUsers(currentFiles())
}

function importerImages() {
  importStore.clearLogs()
  importStore.importImages(currentFiles())
}

function importerSalaires() {
  importStore.clearLogs()
  importStore.importSalaires(currentFiles())
}
</script>

<template>
  <BoNavbar />

  <main class="page">
    <h1>Import</h1>

    <p class="intro">
      Choisissez les fichiers à importer, puis lancez l'import (ordre : users → images → salaires +
      paiements). Chaque import peut aussi être lancé individuellement (les users doivent exister
      avant les images et les salaires).
    </p>

    <!-- Sélection des fichiers -->
    <section class="import-section">
      <h2>Fichiers</h2>

      <label class="file-field">
        <span>CSV employés</span>
        <input type="file" accept=".csv,text/csv" @change="onEmployesChange" />
        <em v-if="employesCsv" class="file-name">{{ employesCsv.name }}</em>
      </label>

      <label class="file-field">
        <span>CSV salaires + paiements</span>
        <input type="file" accept=".csv,text/csv" @change="onSalairesChange" />
        <em v-if="salairesCsv" class="file-name">{{ salairesCsv.name }}</em>
      </label>

      <label class="file-field">
        <span>Images ({ref}.png)</span>
        <input type="file" accept="image/png" multiple @change="onImagesChange" />
        <em class="file-name">{{ imagesLabel }}</em>
      </label>
    </section>

    <!-- Import global -->
    <section class="import-section">
      <h2>Import global</h2>

      <label class="checkbox">
        <input v-model="sansImages" type="checkbox" />
        Ne pas importer les images
      </label>

      <button
        type="button"
        class="import-btn primary"
        :disabled="running !== null"
        @click="importerTout"
      >
        {{ running === 'tout' ? 'Import en cours…' : 'Tout importer' }}
      </button>
    </section>

    <!-- Imports individuels -->
    <section class="import-section">
      <h2>Imports individuels</h2>

      <div class="actions">
        <button
          type="button"
          class="import-btn"
          :disabled="running !== null"
          @click="importerUsers"
        >
          {{ running === 'users' ? 'Import…' : '1. Importer les users' }}
        </button>

        <button
          type="button"
          class="import-btn"
          :disabled="running !== null"
          @click="importerImages"
        >
          {{ running === 'images' ? 'Import…' : '2. Importer les images' }}
        </button>

        <button
          type="button"
          class="import-btn"
          :disabled="running !== null"
          @click="importerSalaires"
        >
          {{ running === 'salaires' ? 'Import…' : '3. Importer salaires + paiements' }}
        </button>
      </div>
    </section>

    <p v-if="error" class="error">{{ error }}</p>

    <!-- Journal -->
    <section v-if="logs.length > 0" class="import-section">
      <h2>Journal</h2>
      <pre class="logs">{{ logs.join('\n') }}</pre>
    </section>
  </main>
</template>

<style scoped>
.page {
  padding: 24px 16px;
}

.intro {
  max-width: 640px;
  color: #555555;
  font-size: 14px;
}

.import-section {
  max-width: 640px;
  margin-bottom: 28px;
}

.import-section h2 {
  font-size: 18px;
  margin-bottom: 10px;
}

.file-field {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  font-size: 14px;
  color: #333333;
}

.file-field > span {
  min-width: 200px;
  font-weight: 600;
}

.file-name {
  color: #666666;
  font-style: normal;
  font-size: 13px;
}

.checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  color: #333333;
}

.checkbox input {
  width: 16px;
  height: 16px;
  accent-color: #7560b3;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.import-btn {
  padding: 10px 16px;
  border: 1px solid #7560b3;
  border-radius: 6px;
  background: #ffffff;
  color: #7560b3;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.import-btn.primary {
  background: #7560b3;
  color: #ffffff;
  border: 0;
}

.import-btn:hover:not(:disabled) {
  background: #f3effc;
}

.import-btn.primary:hover:not(:disabled) {
  background: #6652a4;
}

.import-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.error {
  max-width: 640px;
  color: #dc2626;
  font-size: 14px;
}

.logs {
  margin: 0;
  padding: 12px 14px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #fafafa;
  color: #1f1f1f;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-x: auto;
}
</style>
