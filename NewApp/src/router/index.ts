import { createRouter, createWebHistory } from 'vue-router'

import FoAccueil from '@/pages/FO/FO-Accueil.vue'
import ListeSalariee from '@/pages/FO/ListeSalariee.vue'
import LoginGeneral from '@/pages/LoginGeneral.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: LoginGeneral,
    },
    {
      path: '/fo',
      redirect: '/fo/accueil',
    },
    {
      path: '/fo/accueil',
      name: 'fo-accueil',
      component: FoAccueil,
    },
    {
      path: '/fo/liste-salariee',
      name: 'fo-liste-salariee',
      component: ListeSalariee,
    },
    {
      path: '/login',
      name: 'login',
      component: LoginGeneral,
    },
  ],
})

export default router
