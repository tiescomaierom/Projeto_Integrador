<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { homeFor } from '@/router';
import { getErrorMessage, getErrorStatus } from '@/services/api-client';
import { fetchPublicClinic } from '@/services/petcare-api';
import { useAuthStore } from '@/stores/auth';
import type { PublicClinic } from '@/types/api';
import NotFoundView from '@/views/NotFoundView.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const clinic = ref<PublicClinic | null>(null);
const clinicState = ref<'loading' | 'ready' | 'not-found' | 'error'>('loading');

const identifier = ref('');
const password = ref('');
const errorMessage = ref('');
const isSubmitting = ref(false);

const loadClinic = async () => {
  clinicState.value = 'loading';
  const slug = String(route.params.clinicSlug);
  try {
    clinic.value = await fetchPublicClinic(slug);
    auth.rememberSlug(slug);
    clinicState.value = 'ready';
  } catch (error) {
    clinicState.value = getErrorStatus(error) === 404 ? 'not-found' : 'error';
  }
};

const isEmailOrCpf = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || /^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/.test(value);

const handleSubmit = async () => {
  if (!clinic.value) {
    return;
  }
  if (!isEmailOrCpf(identifier.value.trim())) {
    errorMessage.value = 'Informe um e-mail ou um CPF válido.';
    return;
  }
  if (password.value.length < 8) {
    errorMessage.value = 'A senha tem pelo menos 8 caracteres.';
    return;
  }
  errorMessage.value = '';
  isSubmitting.value = true;
  try {
    await auth.login(clinic.value.slug, identifier.value.trim(), password.value);
    password.value = '';
    await router.push(homeFor(auth.user!));
  } catch (error) {
    errorMessage.value =
      getErrorStatus(error) === 429
        ? 'Muitas tentativas. Aguarde um minuto e tente de novo.'
        : getErrorMessage(error, 'E-mail, CPF ou senha incorretos.');
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(loadClinic);
watch(() => route.params.clinicSlug, loadClinic);
</script>

<template>
  <NotFoundView v-if="clinicState === 'not-found'" />
  <main v-else class="login">
    <section class="login__card">
      <header class="login__header">
        <img
          v-if="clinicState === 'ready' && clinic?.logoPath"
          :src="clinic.logoPath"
          class="login__logo"
          alt=""
        />
        <span v-else class="login__logo" aria-hidden="true">🐾</span>
        <p class="login__eyebrow">Acesso restrito</p>
        <h1 class="login__title">
          {{ clinicState === 'ready' && clinic ? clinic.name : 'Carregando clínica…' }}
        </h1>
      </header>

      <div v-if="clinicState === 'error'" class="login__form">
        <p class="notice notice--error" role="alert">
          ⚠️ Não foi possível falar com o servidor. Verifique se a API está no ar.
        </p>
        <button class="button button--primary" type="button" @click="loadClinic">
          Tentar novamente
        </button>
      </div>

      <form v-else class="login__form" novalidate @submit.prevent="handleSubmit">
        <label class="form-field">
          <span>E-mail ou CPF</span>
          <input
            v-model="identifier"
            class="form-field__input"
            autocomplete="username"
            placeholder="tutor@email.com ou 000.000.000-00"
          />
        </label>
        <label class="form-field">
          <span>Senha</span>
          <input
            v-model="password"
            class="form-field__input"
            type="password"
            autocomplete="current-password"
            placeholder="Mínimo de 8 caracteres"
          />
        </label>

        <p v-if="errorMessage" class="notice notice--error" role="alert">⚠️ {{ errorMessage }}</p>

        <button
          class="button button--primary"
          type="submit"
          :disabled="isSubmitting || clinicState !== 'ready'"
        >
          {{ isSubmitting ? 'Entrando…' : 'Entrar →' }}
        </button>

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
  object-fit: contain;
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

.login__hint {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  text-align: center;
}
</style>
