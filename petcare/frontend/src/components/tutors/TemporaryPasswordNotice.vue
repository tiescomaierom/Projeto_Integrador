<script setup lang="ts">
import { ref } from 'vue';

// A senha provisória aparece uma única vez (a API não guarda o texto, só o hash)
defineProps<{ tutorName: string; password: string }>();
const emit = defineEmits<{ close: [] }>();

const copied = ref(false);

const copyPassword = async (password: string) => {
  try {
    await navigator.clipboard.writeText(password);
    copied.value = true;
  } catch {
    copied.value = false;
  }
};
</script>

<template>
  <section class="notice notice--warning temporary-password" role="status">
    <p>
      🔑 Senha provisória de <strong>{{ tutorName }}</strong>. Anote e entregue ao tutor agora: ela
      não será exibida de novo.
    </p>
    <code class="secret">{{ password }}</code>
    <p class="muted">No primeiro acesso o tutor precisa trocar esta senha.</p>
    <div class="form__actions">
      <button
        class="button button--secondary button--small"
        type="button"
        @click="copyPassword(password)"
      >
        {{ copied ? '✓ Copiada' : '📋 Copiar' }}
      </button>
      <button class="button button--primary button--small" type="button" @click="emit('close')">
        Já anotei
      </button>
    </div>
  </section>
</template>

<style scoped>
.temporary-password {
  display: grid;
  gap: var(--space-1);
}
</style>
