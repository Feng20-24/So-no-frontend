import {createRouter, createWebHistory} from 'vue-router'
import {useUserStore} from '../stores/user.js'
import AuthView from '../views/AuthView.vue'
import DebtListView from '../views/DebtListView.vue'
import HistoryView from '../views/HistoryView.vue'
import CustomerView from '../views/CustomerView.vue'
import ProfileView from '../views/ProfileView.vue'
import AppLayout from "../components/AppLayout.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/auth'
    },
    {
      path: '/auth',
      name: 'auth',
      component: AuthView,
      meta: { requiresGuest: true }
    },
    {
      path: '/app',
        redirect: '/app/debts',
        component: AppLayout,
        meta: {requiresAuth: true},
        children: [
            {
                path: 'debts',
                name: 'debts',
                component: DebtListView,
            },
            {
                path: 'history',
                name: 'history',
                component: HistoryView,
            },
            {
                path: 'customers',
                name: 'customers',
                component: CustomerView,
            },
            {
                path: 'profile',
                name: 'profile',
                component: ProfileView,
            }
        ]
    }
  ]
})

// Navigation guard
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()

    // Initialize auth from localStorage if not already done
  if (!userStore.isAuthenticated) {
      await userStore.initAuth()
  }

  // Check if route requires authentication
  if (to.meta.requiresAuth) {
    if (!userStore.isAuthenticated) {
      next('/auth')
      return
    }

      // Verify token is still valid
    const isValid = await userStore.verifyToken()
    if (!isValid) {
      next('/auth')
      return
    }
  }

  // Check if route requires guest (not authenticated)
  if (to.meta.requiresGuest) {
    if (userStore.isAuthenticated) {
        const isValid = await userStore.verifyToken()
        if (isValid) {
            next('/app/debts')
            return
        } else {
            userStore.clearAuth()
        }
    }
  }

  next()
})

export default router
