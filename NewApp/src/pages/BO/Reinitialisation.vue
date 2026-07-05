<script setup lang="ts">
import { ref } from 'vue'

import BoNavbar from '@/components/layout/BO-Navbar.vue'
import { reinitialiserBase } from '@/services/reinitialisationService'

defineOptions({ name: 'BoReinitialisationPage' })

const loading = ref(false)
const error = ref<string | null>(null)
const message = ref<string | null>(null)

async function reinitialiser() {
  const confirme = window.confirm(
    'Réinitialiser la base de données ? Toutes les données locales (jours fériés) seront définitivement supprimées.',
  )
  if (!confirme) {
    return
  }

  loading.value = true
  error.value = null
  message.value = null

  try {
    const resultat = await reinitialiserBase()
    message.value = `Base réinitialisée : ${resultat.joursFeries} ligne(s) supprimée(s).`
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Erreur inconnue'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <BoNavbar />

  <main class="page">
    <h1>Réinitialisation</h1>

    <p class="warning">
      Cette action vide toutes les tables locales de l'application. Les données supprimées ne
      peuvent pas être récupérées.
    </p>

    <button type="button" class="reset-btn" :disabled="loading" @click="reinitialiser">
      {{ loading ? 'Réinitialisation…' : 'Réinitialiser la base' }}
    </button>

    <p v-if="message" class="success">{{ message }}</p>
    <p v-if="error" class="error">{{ error }}</p>
  </main>
</template>

<style scoped>
.page {
  padding: 24px 16px;
}

.warning {
  max-width: 560px;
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
