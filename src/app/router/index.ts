import { createRouter, createWebHistory } from 'vue-router';
import { tokenStorage } from '@/shared/lib/token-storage';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      component: () => import('@/modules/auth/views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/register',
      component: () => import('@/modules/auth/views/RegisterView.vue'),
      meta: { public: true },
    },
    {
      path: '/forgot-password',
      component: () => import('@/modules/auth/views/ForgotPasswordView.vue'),
      meta: { public: true },
    },
    {
      path: '/reset-password',
      component: () => import('@/modules/auth/views/ResetPasswordView.vue'),
      meta: { public: true },
    },
    { path: '/', component: () => import('@/modules/overview/views/OverviewView.vue') },
    { path: '/transactions', component: () => import('@/modules/transactions/views/TransactionsView.vue') },
    { path: '/budgets', component: () => import('@/modules/budgets/views/BudgetsView.vue') },
    { path: '/pots', component: () => import('@/modules/pots/views/PotsView.vue') },
    { path: '/recurring-bills', component: () => import('@/modules/recurring-bills/views/RecurringBillsView.vue') },
    { path: '/calculator', component: () => import('@/modules/calculator/views/CalculatorView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

router.beforeEach((to) => {
  const authed = !!tokenStorage.get();
  if (!to.meta.public && !authed) return { path: '/login' };
  // Don't bounce already-authed users out of /reset-password — they may be using
  // the link from a different session/device. Only redirect on /login & /register.
  if (authed && (to.path === '/login' || to.path === '/register')) {
    return { path: '/' };
  }
});

export default router;
