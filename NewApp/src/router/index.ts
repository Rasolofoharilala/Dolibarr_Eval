import { createRouter, createWebHistory } from 'vue-router'

import FoAccueil from '@/pages/FO/FO-Accueil.vue'
import ListeSalariee from '@/pages/FO/ListeSalariee.vue'
import Salaire from '@/pages/FO/Salaire.vue'
import BoAccueil from '@/pages/BO/BO-Accueil.vue'
import SalaireGenre from '@/pages/BO/SalaireGenre.vue'
import SalaireMois from '@/pages/BO/SalaireMois.vue'
import SalaireMoisGenre from '@/pages/BO/SalaireMoisGenre.vue'
import JoursFeries from '@/pages/BO/JoursFeries.vue'
import Reinitialisation from '@/pages/BO/Reinitialisation.vue'
import Import from '@/pages/BO/Import.vue'
import LoginGeneral from '@/pages/LoginGeneral.vue'
import SalaireMultipleSalaire from '@/pages/FO/SalaireMultipleSalaire.vue'
import Payement from '@/pages/FO/Payement.vue'
import SalariesDetail from '@/pages/FO/SalariesDetail.vue'
import SalarieDetail from '@/pages/FO/SalarieDetail.vue'
import SalaireJour from '@/pages/FO/SalaireJour.vue'
import PayementMultiple from '@/pages/FO/PayementMultiple.vue'

import { useAuthStore } from '@/stores/authStore'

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
      path: '/fo/salaire',
      name: 'fo-salaire',
      component: Salaire,
    },
    {
      path: '/fo/salaire-multiple-salaire',
      name: 'salaire-multiple-salaire',
      component: SalaireMultipleSalaire,
    },
    {
      path: '/fo/payement',
      name: 'fo-payement',
      component: Payement,
    },
    {
      path: '/fo/salaries',
      name: 'fo-salaries',
      component: SalariesDetail,
    },
    {
      path: '/fo/salarie/:id',
      name: 'fo-salarie-detail',
      component: SalarieDetail,
    },
    {
      path: '/fo/SalaireJour',
      name: 'salaire-jour',
      component: SalaireJour,
    },
    {
      path: '/fo/PayementMultiple',
      name: 'payement-multiple',
      component: PayementMultiple,
    },
    {
      path: '/bo',
      redirect: '/bo/accueil',
    },
    {
      path: '/bo/accueil',
      name: 'bo-accueil',
      component: BoAccueil,
      meta: { requiresBo: true },
    },
    {
      path: '/bo/salaire-genre',
      name: 'bo-salaire-genre',
      component: SalaireGenre,
      meta: { requiresBo: true },
    },
    {
      path: '/bo/salaire-mois',
      name: 'bo-salaire-mois',
      component: SalaireMois,
      meta: { requiresBo: true },
    },
    {
      path: '/bo/salaire-mois-genre',
      name: 'bo-salaire-mois-genre',
      component: SalaireMoisGenre,
      meta: { requiresBo: true },
    },
    {
      path: '/bo/jours-feries',
      name: 'bo-jours-feries',
      component: JoursFeries,
      meta: { requiresBo: true },
    },
    {
      path: '/bo/reinitialisation',
      name: 'bo-reinitialisation',
      component: Reinitialisation,
      meta: { requiresBo: true },
    },
    {
      path: '/bo/import',
      name: 'bo-import',
      component: Import,
      meta: { requiresBo: true },
    },
    {
      path: '/login',
      name: 'login',
      component: LoginGeneral,
    },
  ],
})

// Protection des pages back office : toute route marquée `requiresBo` exige
// d'être authentifié au BO, sinon on redirige vers le login général.
router.beforeEach((to) => {
  if (to.meta.requiresBo) {
    const authStore = useAuthStore()

    if (!authStore.isBoAuthenticated) {
      return { path: '/' }
    }
  }

  return true
})

export default router
