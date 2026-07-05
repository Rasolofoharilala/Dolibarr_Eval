<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'

import BoNavbar from '@/components/layout/BO-Navbar.vue'
import { reinitialiserBase } from '@/services/reinitialisationService'
import { useReinitialisationDolibarrStore } from '@/stores/reinitialisationDolibarrStore'

defineOptions({ name: 'BoReinitialisationPage' })

// ── Réinitialisation de la base LOCALE (SQLite) ──────────────────────────────
const loading = ref(false)
const error = ref<string | null>(null)
const message = ref<string | null>(null)

// Cœur de la réinitialisation locale (sans confirmation), réutilisable.
async function runReinitialiserLocale() {
  loading.value = true
  error.value = null
  message.value = null

  try {
    const resultat = await reinitialiserBase()
    message.value = `Base locale réinitialisée : ${resultat.joursFeries} ligne(s) supprimée(s).`
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Erreur inconnue'
  } finally {
    loading.value = false
  }
}

async function reinitialiserLocale() {
  const confirme = window.confirm(
    'Réinitialiser la base locale ? Toutes les données locales (jours fériés) seront définitivement supprimées.',
  )
  if (!confirme) {
    return
  }
  await runReinitialiserLocale()
}

// ── Réinitialisation de la base DOLIBARR ─────────────────────────────────────
// L'orchestration (GET ids → boucle DELETE) vit dans le store.
const dolibarrStore = useReinitialisationDolibarrStore()
const {
  running: dolibarrRunning,
  error: dolibarrError,
  progress: dolibarrProgress,
  totalSupprime: dolibarrTotal,
} = storeToRefs(dolibarrStore)

const dolibarrMessage = ref<string | null>(null)

// Cœur de la réinitialisation Dolibarr (sans confirmation), réutilisable.
async function runReinitialiserDolibarr() {
  dolibarrMessage.value = null
  const ok = await dolibarrStore.reinitialiser()
  if (ok) {
    dolibarrMessage.value = `Base Dolibarr réinitialisée : ${dolibarrTotal.value} élément(s) supprimé(s).`
  }
}

async function reinitialiserDolibarr() {
  const confirme = window.confirm(
    'Réinitialiser la base Dolibarr ? Les paiements de salaire, salaires et utilisateurs (hors compte courant et comptes admin) seront définitivement supprimés. Action irréversible.',
  )
  if (!confirme) {
    return
  }
  await runReinitialiserDolibarr()
}

// ── Réinitialisation TOTALE (locale + Dolibarr) ──────────────────────────────
async function reinitialiserTout() {
  const confirme = window.confirm(
    'Tout réinitialiser (base locale ET base Dolibarr) ? Action irréversible.',
  )
  if (!confirme) {
    return
  }
  await runReinitialiserLocale()
  await runReinitialiserDolibarr()
}
</script>

<template>
  <BoNavbar />

  <main class="page">
    <h1>Réinitialisation</h1>

    <!-- Tout réinitialiser (local + Dolibarr) -->
    <section class="reset-section">
      <h2>Tout réinitialiser</h2>
      <p class="warning">
        Réinitialise en une seule action la base locale ET la base Dolibarr. Action irréversible.
      </p>

      <button
        type="button"
        class="reset-btn"
        :disabled="loading || dolibarrRunning"
        @click="reinitialiserTout"
      >
        {{ loading || dolibarrRunning ? 'Réinitialisation…' : 'Tout réinitialiser' }}
      </button>
    </section>

    <!-- Base locale (SQLite) -->
    <section class="reset-section">
      <h2>Base locale</h2>
      <p class="warning">
        Cette action vide toutes les tables locales de l'application. Les données supprimées ne
        peuvent pas être récupérées.
      </p>

      <button type="button" class="reset-btn" :disabled="loading" @click="reinitialiserLocale">
        {{ loading ? 'Réinitialisation…' : 'Réinitialiser la base locale' }}
      </button>

      <p v-if="message" class="success">{{ message }}</p>
      <p v-if="error" class="error">{{ error }}</p>
    </section>

    <!-- Base Dolibarr -->
    <section class="reset-section">
      <h2>Base Dolibarr</h2>
      <p class="warning">
        Supprime les paiements de salaire, les salaires puis les utilisateurs (le compte courant et
        les comptes administrateurs sont préservés). Action irréversible sur les données métier.
      </p>

      <button
        type="button"
        class="reset-btn"
        :disabled="dolibarrRunning"
        @click="reinitialiserDolibarr"
      >
        {{ dolibarrRunning ? 'Réinitialisation…' : 'Réinitialiser la base Dolibarr' }}
      </button>

      <p v-if="dolibarrRunning && dolibarrProgress" class="progress">{{ dolibarrProgress }}</p>
      <p v-if="dolibarrMessage" class="success">{{ dolibarrMessage }}</p>
      <p v-if="dolibarrError" class="error">{{ dolibarrError }}</p>
    </section>
  </main>
</template>

<style scoped>
.page {
  padding: 24px 16px;
}

.reset-section {
  max-width: 560px;
  margin-bottom: 32px;
}

.reset-section h2 {
  font-size: 18px;
  margin-bottom: 8px;
}

.warning {
  color: #92400e;
  font-size: 14px;
}

.reset-btn {
  padding: 10px 16px;
  border: 0;
  border-radius: 6px;
  background: #dc2626;
  color: #ffffff;
  font-size: 14px;
  cursor: pointer;
}

.reset-btn:hover:not(:disabled) {
  background: #b91c1c;
}

.reset-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.progress {
  margin-top: 12px;
  color: #334155;
  font-size: 14px;
}

.success {
  margin-top: 12px;
  color: #166534;
  font-size: 14px;
}

.error {
  margin-top: 12px;
  color: #dc2626;
  font-size: 14px;
}
</style>
