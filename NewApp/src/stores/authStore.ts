import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * Store d'authentification du BACK OFFICE.
 *
 * Le back office est protégé par un code unique (mot de passe partagé). L'état
 * « connecté » est persisté en sessionStorage pour survivre à un rafraîchissement
 * de la page (mais pas à la fermeture de l'onglet).
 */

// Code unique attendu pour accéder au back office.
const BO_CODE = 'pass'

// Clé de persistance en sessionStorage.
const STORAGE_KEY = 'bo-authenticated'

export const useAuthStore = defineStore('auth', () => {
  const isBoAuthenticated = ref(sessionStorage.getItem(STORAGE_KEY) === 'true')

  /**
   * Tente de connecter au back office avec le code fourni.
   * @returns `true` si le code est correct.
   */
  function loginBo(code: string): boolean {
    if (code === BO_CODE) {
      isBoAuthenticated.value = true
      sessionStorage.setItem(STORAGE_KEY, 'true')
      return true
    }

    return false
  }

  function logoutBo() {
    isBoAuthenticated.value = false
    sessionStorage.removeItem(STORAGE_KEY)
  }

  return {
    isBoAuthenticated,
    loginBo,
    logoutBo,
  }
})
