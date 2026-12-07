<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { findClinicBySlug } from '@/services/clinic-mock';
import NotFoundView from '@/views/NotFoundView.vue';

const route = useRoute();
const router = useRouter();
const clinic = computed(() => findClinicBySlug(String(route.params.clinicSlug)));

const identifier = ref('');
const password = ref('');
const errorMessage = ref('');

const isEmailOrCpf = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || /^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/.test(value);

const handleSubmit = () => {
  if (!isEmailOrCpf(identifier.value.trim())) {
    errorMessage.value = 'Informe um e-mail ou um CPF válido.';
    return;
  }
  if (password.value.length < 8) {
    errorMessage.value = 'A senha tem pelo menos 8 caracteres.';
    return;
  }
  errorMessage.value = '';
  // Visual only: real authentication comes in sprint 5
  router.push({ name: 'tutor-dashboard' });
};
</script>

<template>
  <NotFoundView v-if="!clinic" />
  <main v-else class="login">
    <section class="login__card">
      <header class="login__header">
        <span class="login__logo" aria-hidden="true">🐾</span>
        <p class="login__eyebrow">Acesso restrito</p>
        <h1 class="login__title">{{ clinic.name }}</h1>
      </header>

      <form class="login__form" novalidate @submit.prevent="handleSubmit">
        <label class="login__field">
          <span>E-mail ou CPF</span>
          <input
            v-model="identifier"
            class="login__input"
            autocomplete="username"
            placeholder="tutor@email.com ou 000.000.000-00"
          />
        </label>
        <label class="login__field">
          <span>Senha</span>
          <input
            v-model="password"
            class="login__input"
            type="password"
            autocomplete="current-password"
            placeholder="Mínimo de 8 caracteres"
          />
        </label>

        <p v-if="errorMessage" class="login__error" role="alert">⚠️ {{ errorMessage }}</p>

        <button class="button button--primary" type="submit">Entrar no painel →</button>

        <p class="login__hint">
          Primeiro acesso? Use a senha provisória fornecida pela recepção.<br />
          Esqueceu a senha? Peça a redefinição à clínica.
        </p>
      </form>
    </section>
  </main>
</template>

<style scoped>
.login {
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: var(--space-4);
  background: var(--gradient-brand);
}

.login__card {
  overflow: hidden;
  width: min(100%, 26rem);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: 0 24px 48px rgb(0 0 0 / 25%);
}

.login__header {
  padding: var(--space-8) var(--space-6) var(--space-6);
  border-bottom: 4px solid var(--color-yellow-500);
  background: var(--color-purple-100);
  text-align: center;
}

.login__logo {
  display: inline-grid;
  width: 4rem;
  height: 4rem;
  place-items: center;
  border-radius: var(--radius-pill);
  background: var(--gradient-cta);
  font-size: var(--font-size-xl);
}

.login__eyebrow {
  margin-top: var(--space-3);
  color: var(--color-purple-700);
  font-size: var(--font-size-sm);
  font-weight: 700;
}

.login__title {
  font-size: var(--font-size-lg);
}

.login__form {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-6);
}

.login__field {
  display: grid;
  gap: var(--space-1);
  font-weight: 700;
}

.login__input {
  min-height: 2.75rem;
  padding: var(--space-2) var(--space-3);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.login__error {
  color: var(--color-danger);
  font-weight: 700;
}

.login__hint {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  text-align: center;
}
</style>
