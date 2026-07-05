<template>
  <nav class="navbar">
    <RouterLink
      v-for="item in navItems"
      :key="item.path"
      :to="item.path"
      class="nav-link"
      active-class="active"
    >
      {{ item.label }}
    </RouterLink>

    <button type="button" class="logout-link" @click="deconnexion">Deconnexion</button>
  </nav>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/authStore'

type NavItem = {
  label: string
  path: string
}

const navItems: NavItem[] = [
  {
    label: 'Accueil',
    path: '/bo/accueil',
  },
  {
    label: 'Salaire par genre',
    path: '/bo/salaire-genre',
  },
  {
    label: 'Salaire par mois',
    path: '/bo/salaire-mois',
  },
  {
    label: 'Salaire mois + genre',
    path: '/bo/salaire-mois-genre',
  },
  {
    label: 'Jours fériés',
    path: '/bo/jours-feries',
  },
  {
    label: 'Réinitialisation',
    path: '/bo/reinitialisation',
  },
  {
    label: 'Import',
    path: '/bo/import',
  },
]

const router = useRouter()
const authStore = useAuthStore()

function deconnexion() {
  authStore.logoutBo()
  router.push('/')
}
</script>

<style scoped>
.navbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid #e5e5e5;
  background: #ffffff;
}

.nav-link {
  padding: 8px 12px;
  border-radius: 6px;
  color: #333333;
  text-decoration: none;
  font-size: 14px;
}

.nav-link:hover {
  background: #f5f5f5;
}

.nav-link.active {
  background: #eeeeee;
  font-weight: 500;
}

.logout-link {
  margin-left: auto;
  padding: 8px 12px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #333333;
  font-size: 14px;
  cursor: pointer;
}

.logout-link:hover {
  background: #f5f5f5;
}
</style>
