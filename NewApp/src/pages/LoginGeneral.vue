<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

// Code unique du back office, pré-rempli par défaut dans l'input.
const code = ref('pass')
const error = ref<string | null>(null)

function connexionBo() {
  error.value = null

  if (authStore.loginBo(code.value)) {
    router.push('/bo/accueil')
  } else {
    error.value = 'Code incorrect'
  }
}
</script>

<template>
  <main class="login-page">
    <section class="office-choice">
      <RouterLink to="/fo/accueil" class="front-office-link">Front Office</RouterLink>
    </section>

    <section class="bo-login">
      <h1>Back Office</h1>

      <form class="bo-form" @submit.prevent="connexionBo">
        <label class="field">
          <span>Code d'accès</span>
          <input v-model="code" type="password" name="bo-code" autocomplete="off" />
        </label>

        <p v-if="error" class="error">{{ error }}</p>

        <button type="submit">Se connecter</button>
      </form>
    </section>
  </main>
</template>

<style scoped>
.login-page {
  display: grid;
  gap: 24px;
  max-width: 360px;
  margin: 48px auto;
  padding: 0 16px;
}

.front-office-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #ffffff;
  color: #333333;
  font-size: 14px;
  text-decoration: none;
}

.front-office-link:hover {
  background: #f5f5f5;
}

.bo-login {
  padding-top: 8px;
  border-top: 1px solid #e5e5e5;
}

.bo-login h1 {
  margin: 16px 0;
  font-size: 24px;
  font-weight: 600;
}

.bo-form {
  display: grid;
  gap: 12px;
}

.field {
  display: grid;
  gap: 6px;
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

.error {
  margin: 0;
  color: #b42318;
  font-size: 14px;
}

.bo-form button {
  padding: 10px 12px;
  border: 0;
  border-radius: 6px;
  background: #7560b3;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.bo-form button:hover {
  background: #6652a4;
}
</style>
