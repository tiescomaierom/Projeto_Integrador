<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import AppShell from '@/components/ui/AppShell.vue';
import { homeFor } from '@/router';
import { getErrorMessage } from '@/services/api-client';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

const currentPassword = ref('');
const newPassword = ref('');
const confirmation = ref('');
const errorMessage = ref('');
const isSubmitting = ref(false);

const handleSubmit = async () => {
  if (newPassword.value.length < 8) {
    errorMessage.value = 'A nova senha precisa ter pelo menos 8 caracteres.';
    return;
  }
  if (newPassword.value !== confirmation.value) {
    errorMessage.value = 'A confirmação não confere com a nova senha.';
    return;
  }
  if (newPassword.value === currentPassword.value) {
    errorMessage.value = 'A nova senha precisa ser diferente da atual.';
    return;
  }
  errorMessage.value = '';
  isSubmitting.value = true;
  try {
    // A API devolve um token novo, já sem a pendência de troca
    await auth.changePassword(currentPassword.value, newPassword.value);
    await router.push(homeFor(auth.user!));
  } catch (error) {
    errorMessage.value = getErrorMessage(error);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <AppShell title="Trocar senha" subtitle="Defina uma senha pessoal para continuar">
    <section class="card change-password">
      <p v-if="auth.user?.mustChangePassword" class="notice notice--warning">
        🔐 Você entrou com uma senha provisória. Troque-a para acessar o sistema.
      </p>
      <form class="form" novalidate @submit.prevent="handleSubmit">
        <label class="form-field">
          <span>Senha atual (ou provisória)</span>
          <input
            v-model="currentPassword"
            class="form-field__input"
            type="password"
            autocomplete="current-password"
          />
        </label>
        <label class="form-field">
          <span>Nova senha</span>
          <input
            v-model="newPassword"
            class="form-field__input"
            type="password"
            autocomplete="new-password"
            placeholder="Mínimo de 8 caracteres"
          />
        </label>
        <label class="form-field">
          <span>Confirme a nova senha</span>
          <input
            v-model="confirmation"
            class="form-field__input"
            type="password"
            autocomplete="new-password"
          />
        </label>

        <p v-if="errorMessage" class="notice notice--error" role="alert">⚠️ {{ errorMessage }}</p>

        <div class="form__actions">
          <button class="button button--primary" type="submit" :disabled="isSubmitting">
            {{ isSubmitting ? 'Salvando…' : 'Salvar nova senha' }}
          </button>
        </div>
      </form>
    </section>
  </AppShell>
</template>

<style scoped>
.change-password {
  display: grid;
  gap: var(--space-4);
  max-width: 28rem;
}
</style>
