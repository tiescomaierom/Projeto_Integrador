import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '@/views/LoginView.vue';
import NotFoundView from '@/views/NotFoundView.vue';
import TutorDashboardView from '@/views/TutorDashboardView.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/clinica-demo/login' },
    { path: '/:clinicSlug/login', name: 'login', component: LoginView },
    { path: '/tutor/painel', name: 'tutor-dashboard', component: TutorDashboardView },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
  ],
});

export default router;
