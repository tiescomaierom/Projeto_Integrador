import { createRouter, createWebHistory, type RouteLocationRaw } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import type { Role, UserProfile } from '@/types/api';

declare module 'vue-router' {
  interface RouteMeta {
    // Rota aberta (login). Sem isso, exige sessão.
    public?: boolean;
    // Papéis que podem abrir a tela (o backend confere de novo em cada chamada)
    roles?: Role[];
    // Tela de troca de senha: única liberada com senha provisória pendente
    allowPendingPassword?: boolean;
  }
}

// Telas do MVP (D-013). Carregadas sob demanda para o primeiro acesso ser leve.
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('@/views/NotFoundView.vue') },
    {
      path: '/trocar-senha',
      name: 'change-password',
      component: () => import('@/views/ChangePasswordView.vue'),
      meta: { allowPendingPassword: true, roles: ['admin', 'user'] },
    },
    {
      path: '/tutor/painel',
      name: 'tutor-dashboard',
      component: () => import('@/views/TutorDashboardView.vue'),
      meta: { roles: ['user'] },
    },
    {
      path: '/tutor/perfil',
      name: 'tutor-profile',
      component: () => import('@/views/TutorProfileView.vue'),
      meta: { roles: ['user'] },
    },
    {
      path: '/clinica/perfil',
      name: 'clinic-profile',
      component: () => import('@/views/ClinicProfileView.vue'),
      meta: { roles: ['admin'] },
    },
    {
      path: '/clinica/tutores',
      name: 'tutors',
      component: () => import('@/views/TutorsListView.vue'),
      meta: { roles: ['admin'] },
    },
    {
      path: '/clinica/tutores/:id(\\d+)',
      name: 'tutor-detail',
      component: () => import('@/views/TutorDetailView.vue'),
      meta: { roles: ['admin'] },
    },
    {
      path: '/clinica/tutores/:id(\\d+)/pets/novo',
      name: 'pet-wizard',
      component: () => import('@/views/PetWizardView.vue'),
      meta: { roles: ['admin'] },
    },
    {
      path: '/clinica/pets/:id(\\d+)/registros/novo',
      name: 'record-form',
      component: () => import('@/views/RecordFormView.vue'),
      meta: { roles: ['admin'] },
    },
    // Fica por último entre as rotas fixas: "/tutor/..." e "/clinica/..." não são slugs
    {
      path: '/:clinicSlug/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { public: true },
    },
  ],
});

// Tela inicial de cada perfil depois do login
export const homeFor = (user: UserProfile): RouteLocationRaw => {
  if (user.mustChangePassword) {
    return { name: 'change-password' };
  }
  return user.role === 'admin' ? { name: 'tutors' } : { name: 'tutor-dashboard' };
};

router.beforeEach(async (to) => {
  const auth = useAuthStore();

  if (to.name === 'home') {
    const user = await auth.loadUser();
    return user ? homeFor(user) : auth.loginPath;
  }
  if (to.meta.public) {
    return true;
  }

  const user = await auth.loadUser();
  if (!user) {
    return auth.loginPath;
  }
  if (user.mustChangePassword && !to.meta.allowPendingPassword) {
    return { name: 'change-password' };
  }
  if (to.meta.roles && !to.meta.roles.includes(user.role)) {
    return homeFor(user);
  }
  return true;
});

export default router;
