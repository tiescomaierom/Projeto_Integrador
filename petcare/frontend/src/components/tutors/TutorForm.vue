<script setup lang="ts">
import { reactive, ref } from 'vue';
import { formatCpfInput, onlyDigits } from '@/services/format';
import type { TutorInput } from '@/types/api';

// Dados do tutor conforme a D-014: nome, CPF e WhatsApp obrigatórios; e-mail opcional.
const props = defineProps<{
  initial?: Partial<TutorInput>;
  // Na edição o CPF não é reenviado (chega mascarado da API)
  editing?: boolean;
  submitting?: boolean;
  submitLabel: string;
}>();

const emit = defineEmits<{ submit: [payload: TutorInput]; cancel: [] }>();

const form = reactive({
  name: props.initial?.name ?? '',
  cpf: props.editing ? '' : (props.initial?.cpf ?? ''),
  whatsapp: props.initial?.whatsapp ?? '',
  email: props.initial?.email ?? '',
  address: props.initial?.address ?? '',
  notifyVaccineWhatsapp: props.initial?.notifyVaccineWhatsapp ?? true,
  notifyVisitEmail: props.initial?.notifyVisitEmail ?? false,
});
const errorMessage = ref('');

const handleCpfInput = (event: Event) => {
  form.cpf = formatCpfInput((event.target as HTMLInputElement).value);
};

const handleSubmit = () => {
  if (form.name.trim().length < 2) {
    errorMessage.value = 'Informe o nome do tutor.';
    return;
  }
  if (!props.editing && onlyDigits(form.cpf).length !== 11) {
    errorMessage.value = 'Informe um CPF com 11 dígitos.';
    return;
  }
  if (onlyDigits(form.whatsapp).length < 10) {
    errorMessage.value = 'Informe o WhatsApp com DDD.';
    return;
  }
  if (form.notifyVisitEmail && !form.email.trim()) {
    errorMessage.value = 'Para enviar o resumo por e-mail, informe o e-mail do tutor.';
    return;
  }
  errorMessage.value = '';
  emit('submit', {
    name: form.name.trim(),
    cpf: form.cpf,
    whatsapp: form.whatsapp.trim(),
    email: form.email.trim() || null,
    address: form.address.trim() || null,
    notifyVaccineWhatsapp: form.notifyVaccineWhatsapp,
    notifyVisitEmail: form.notifyVisitEmail,
  });
};
</script>

<template>
  <form class="form" novalidate @submit.prevent="handleSubmit">
    <div class="form__grid">
      <label class="form-field">
        <span>Nome completo *</span>
        <input v-model="form.name" class="form-field__input" maxlength="120" />
      </label>
      <label v-if="!editing" class="form-field">
        <span>CPF *</span>
        <input
          :value="form.cpf"
          class="form-field__input"
          inputmode="numeric"
          placeholder="000.000.000-00"
          @input="handleCpfInput"
        />
      </label>
      <label class="form-field">
        <span>WhatsApp *</span>
        <input
          v-model="form.whatsapp"
          class="form-field__input"
          inputmode="tel"
          placeholder="(48) 99999-0000"
          maxlength="30"
        />
      </label>
      <label class="form-field">
        <span>E-mail <span class="form-field__hint">(opcional)</span></span>
        <input v-model="form.email" class="form-field__input" type="email" maxlength="160" />
      </label>
      <label class="form-field">
        <span>Endereço <span class="form-field__hint">(opcional)</span></span>
        <input v-model="form.address" class="form-field__input" maxlength="255" />
      </label>
    </div>

    <fieldset class="tutor-form__prefs">
      <legend>Preferências de aviso</legend>
      <label class="form-check">
        <input v-model="form.notifyVaccineWhatsapp" type="checkbox" />
        Lembretes de vacina pelo WhatsApp
      </label>
      <label class="form-check">
        <input v-model="form.notifyVisitEmail" type="checkbox" />
        Resumo da consulta por e-mail
      </label>
    </fieldset>

    <p v-if="errorMessage" class="notice notice--error" role="alert">⚠️ {{ errorMessage }}</p>

    <div class="form__actions">
      <button class="button button--secondary" type="button" @click="emit('cancel')">
        Cancelar
      </button>
      <button class="button button--primary" type="submit" :disabled="submitting">
        {{ submitting ? 'Salvando…' : submitLabel }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.tutor-form__prefs {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.tutor-form__prefs legend {
  padding: 0 var(--space-1);
  font-weight: 800;
}
</style>
