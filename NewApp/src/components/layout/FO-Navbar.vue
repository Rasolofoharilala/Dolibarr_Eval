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

    <RouterLink to="/" class="logout-link">Deconnexion</RouterLink>
  </nav>
</template>

<script setup lang="ts">
type NavItem = {
  label: string
  path: string
}

const navItems: NavItem[] = [
  {
    label: 'Accueil',
    path: '/fo/accueil',
  },
  {
    label: 'Liste salariee',
    path: '/fo/liste-salariee',
  },
  {
    label: 'Salaire',
    path: '/fo/salaire',
  },
  {
    label: 'Salaire Multiples salaire',
    path: '/fo/salaire-multiple-salaire',
  },
  {
    label: 'Paiements',
    path: '/fo/payement',
  },
  {
    label: 'Détails salariés',
    path: '/fo/salaries',
  },
  {
    label: 'Salaire Jour',
    path: '/fo/SalaireJour',
  },
  {
    label: 'Payement Multiple ',
    path: '/fo/PayementMultiple',
  },
]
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
  border-radius: 6px;
  color: #333333;
  text-decoration: none;
  font-size: 14px;
}

.logout-link:hover {
  background: #f5f5f5;
}
</style>
