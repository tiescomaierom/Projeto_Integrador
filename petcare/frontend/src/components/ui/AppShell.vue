<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

defineProps<{ title: string; subtitle?: string }>();

const auth = useAuthStore();
const router = useRouter();

const links = computed(() =>
  auth.user?.role === 'admin'
    ? [
        { to: '/clinica/tutores', label: 'Tutores' },
        { to: '/clinica/perfil', label: 'Clínica' },
      ]
    : [
        { to: '/tutor/painel', label: 'Meus pets' },
        { to: '/tutor/perfil', label: 'Perfil' },
      ],
);

const handleLogout = () => {
  const loginPath = auth.loginPath;
  auth.logout();
  void router.push(loginPath);
};
</script>

<template>
  <div class="app-shell">
    <header class="app-shell__header">
      <div class="app-shell__container app-shell__bar">
        <p class="app-shell__brand">🐾 PetCare • {{ auth.user?.clinic?.name ?? 'Clínica' }}</p>
        <nav v-if="!auth.user?.mustChangePassword" class="app-shell__nav" aria-label="Principal">
          <RouterLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="app-shell__link"
            active-class="app-shell__link--active"
          >
            {{ link.label }}
          </RouterLink>
          <button class="app-shell__logout" type="button" @click="handleLogout">Sair</button>
        </nav>
      </div>
      <div class="app-shell__container">
        <h1 class="app-shell__title">{{ title }}</h1>
        <p v-if="subtitle" class="app-shell__subtitle">{{ subtitle }}</p>
      </div>
    </header>

    <main class="app-shell__container app-shell__content">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.app-shell__container {
  width: min(100%, 60rem);
  margin: 0 auto;
  padding: 0 var(--space-4);
}

.app-shell__header {
  padding: var(--space-4) 0 var(--space-6);
  border-bottom: 4px solid var(--color-yellow-500);
  background: var(--gradient-brand);
  color: var(--color-surface);
}

.app-shell__bar {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-4);
}

.app-shell__brand {
  color: var(--color-yellow-300);
  font-size: var(--font-size-sm);
  font-weight: 800;
}

.app-shell__nav {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
}

.app-shell__link,
.app-shell__logout {
  padding: var(--space-1) var(--space-3);
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--color-surface);
  font-size: var(--font-size-sm);
  font-weight: 800;
  text-decoration: none;
}

.app-shell__link--active {
  background: var(--color-surface);
  color: var(--color-purple-900);
}

.app-shell__logout {
  border: 2px solid var(--color-yellow-300);
}

.app-shell__title {
  font-size: var(--font-size-xl);
}

.app-shell__subtitle {
  color: var(--color-purple-100);
}

.app-shell__content {
  display: grid;
  gap: var(--space-4);
  padding-top: var(--space-6);
  padding-bottom: var(--space-8);
}
</style>
