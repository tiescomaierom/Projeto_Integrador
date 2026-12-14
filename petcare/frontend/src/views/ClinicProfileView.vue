<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import AppShell from '@/components/ui/AppShell.vue';
import { getErrorMessage } from '@/services/api-client';
import { onlyDigits } from '@/services/format';
import {
  fetchClinicProfile,
  fetchSignature,
  updateClinicProfile,
  uploadSignature,
} from '@/services/petcare-api';

// WF-02: perfil da clínica e do veterinário responsável (o admin logado)
const state = ref<'loading' | 'ready' | 'error'>('loading');
const slug = ref('');

const clinic = reactive({
  name: '',
  cnpj: '',
  phone: '',
  emergencyPhone: '',
  email: '',
  addressLine: '',
  city: '',
  state: '',
  isOnCall24h: false,
  slotDurationMinutes: 30,
  weekdaysOpenAt: '',
  weekdaysCloseAt: '',
  saturdayOpenAt: '',
  saturdayCloseAt: '',
});
const veterinarian = reactive({ name: '', crmv: '', crmvState: '', specialties: '' });

const isSaving = ref(false);
const signatureUrl = ref<string | null>(null);
const isUploadingSignature = ref(false);
const MAX_SIGNATURE_BYTES = 512 * 1024;
const errorMessage = ref('');
const successMessage = ref('');

// O banco devolve hora como "08:00:00"; o campo de hora usa "08:00"
const toTimeInput = (value: string | null): string => (value ? value.slice(0, 5) : '');
const orNull = (value: string): string | null => value.trim() || null;

const showSignature = async (hasSignature: boolean) => {
  if (signatureUrl.value) {
    URL.revokeObjectURL(signatureUrl.value);
    signatureUrl.value = null;
  }
  if (hasSignature) {
    try {
      signatureUrl.value = URL.createObjectURL(await fetchSignature());
    } catch {
      // Arquivo ausente nesta máquina (o banco é compartilhado, a pasta não): segue sem imagem
    }
  }
};

const handleSignatureChange = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) {
    return;
  }
  errorMessage.value = '';
  successMessage.value = '';
  if (file.type !== 'image/png') {
    errorMessage.value = 'A assinatura deve ser uma imagem PNG.';
  } else if (file.size > MAX_SIGNATURE_BYTES) {
    errorMessage.value = 'A assinatura deve ter no máximo 512 KB.';
  } else {
    isUploadingSignature.value = true;
    try {
      const profile = await uploadSignature(file);
      await showSignature(profile.veterinarian.hasSignature);
      successMessage.value = '✅ Assinatura atualizada.';
    } catch (error) {
      errorMessage.value = getErrorMessage(error);
    } finally {
      isUploadingSignature.value = false;
    }
  }
  input.value = '';
};

onBeforeUnmount(() => {
  if (signatureUrl.value) {
    URL.revokeObjectURL(signatureUrl.value);
  }
});

const loadProfile = async () => {
  state.value = 'loading';
  try {
    const profile = await fetchClinicProfile();
    slug.value = profile.clinic.slug;
    Object.assign(clinic, {
      name: profile.clinic.name,
      cnpj: profile.clinic.cnpj ?? '',
      phone: profile.clinic.phone ?? '',
      emergencyPhone: profile.clinic.emergencyPhone ?? '',
      email: profile.clinic.email ?? '',
      addressLine: profile.clinic.addressLine ?? '',
      city: profile.clinic.city ?? '',
      state: profile.clinic.state ?? '',
      isOnCall24h: profile.clinic.isOnCall24h,
      slotDurationMinutes: profile.clinic.slotDurationMinutes,
      weekdaysOpenAt: toTimeInput(profile.clinic.weekdaysOpenAt),
      weekdaysCloseAt: toTimeInput(profile.clinic.weekdaysCloseAt),
      saturdayOpenAt: toTimeInput(profile.clinic.saturdayOpenAt),
      saturdayCloseAt: toTimeInput(profile.clinic.saturdayCloseAt),
    });
    Object.assign(veterinarian, {
      name: profile.veterinarian.name,
      crmv: profile.veterinarian.crmv ?? '',
      crmvState: profile.veterinarian.crmvState ?? '',
      specialties: profile.veterinarian.specialties ?? '',
    });
    state.value = 'ready';
    await showSignature(profile.veterinarian.hasSignature);
  } catch {
    state.value = 'error';
  }
};

const handleSubmit = async () => {
  errorMessage.value = '';
  successMessage.value = '';
  const cnpj = onlyDigits(clinic.cnpj);
  if (cnpj && cnpj.length !== 14) {
    errorMessage.value = 'O CNPJ precisa ter 14 dígitos.';
    return;
  }
  if (!veterinarian.name.trim() || !veterinarian.crmv.trim() || !veterinarian.crmvState.trim()) {
    errorMessage.value = 'Informe nome, CRMV e UF do veterinário responsável.';
    return;
  }
  isSaving.value = true;
  try {
    await updateClinicProfile({
      clinic: {
        name: clinic.name.trim(),
        cnpj: cnpj || null,
        phone: orNull(clinic.phone),
        emergencyPhone: orNull(clinic.emergencyPhone),
        email: orNull(clinic.email),
        addressLine: orNull(clinic.addressLine),
        city: orNull(clinic.city),
        state: orNull(clinic.state.toUpperCase()),
        isOnCall24h: clinic.isOnCall24h,
        slotDurationMinutes: Number(clinic.slotDurationMinutes),
        weekdaysOpenAt: orNull(clinic.weekdaysOpenAt),
        weekdaysCloseAt: orNull(clinic.weekdaysCloseAt),
        saturdayOpenAt: orNull(clinic.saturdayOpenAt),
        saturdayCloseAt: orNull(clinic.saturdayCloseAt),
      },
      veterinarian: {
        name: veterinarian.name.trim(),
        crmv: veterinarian.crmv.trim(),
        crmvState: veterinarian.crmvState.trim().toUpperCase(),
        specialties: orNull(veterinarian.specialties),
      },
    });
    successMessage.value = '✅ Perfil atualizado.';
  } catch (error) {
    errorMessage.value = getErrorMessage(error);
  } finally {
    isSaving.value = false;
  }
};

onMounted(loadProfile);
</script>

<template>
  <AppShell title="Perfil da clínica" subtitle="Dados da clínica e do veterinário responsável">
    <p v-if="state === 'loading'" class="card" role="status">Carregando perfil…</p>
    <div v-else-if="state === 'error'" class="card" role="alert">
      <p>⚠️ Não foi possível carregar o perfil.</p>
      <button class="button button--primary" type="button" @click="loadProfile">
        Tentar novamente
      </button>
    </div>

    <form v-else class="form" novalidate @submit.prevent="handleSubmit">
      <section class="card form">
        <h2 class="section-title">Clínica</h2>
        <p class="muted">Endereço de login: /{{ slug }}/login (o slug não muda)</p>
        <div class="form__grid">
          <label class="form-field">
            <span>Nome fantasia *</span>
            <input v-model="clinic.name" class="form-field__input" maxlength="120" />
          </label>
          <label class="form-field">
            <span>CNPJ <span class="form-field__hint">(só números)</span></span>
            <input
              v-model="clinic.cnpj"
              class="form-field__input"
              inputmode="numeric"
              maxlength="18"
            />
          </label>
          <label class="form-field">
            <span>Telefone</span>
            <input
              v-model="clinic.phone"
              class="form-field__input"
              inputmode="tel"
              maxlength="30"
            />
          </label>
          <label class="form-field">
            <span>Telefone de emergência</span>
            <input
              v-model="clinic.emergencyPhone"
              class="form-field__input"
              inputmode="tel"
              maxlength="30"
            />
          </label>
          <label class="form-field">
            <span>E-mail</span>
            <input v-model="clinic.email" class="form-field__input" type="email" maxlength="160" />
          </label>
          <label class="form-field">
            <span>Endereço</span>
            <input v-model="clinic.addressLine" class="form-field__input" maxlength="160" />
          </label>
          <label class="form-field">
            <span>Cidade</span>
            <input v-model="clinic.city" class="form-field__input" maxlength="80" />
          </label>
          <label class="form-field">
            <span>UF</span>
            <input v-model="clinic.state" class="form-field__input" maxlength="2" />
          </label>
        </div>
      </section>

      <section class="card form">
        <h2 class="section-title">Funcionamento</h2>
        <label class="form-check">
          <input v-model="clinic.isOnCall24h" type="checkbox" />
          Plantão 24 horas
        </label>
        <div class="form__grid">
          <label class="form-field">
            <span>Seg. a sex.: abre</span>
            <input v-model="clinic.weekdaysOpenAt" class="form-field__input" type="time" />
          </label>
          <label class="form-field">
            <span>Seg. a sex.: fecha</span>
            <input v-model="clinic.weekdaysCloseAt" class="form-field__input" type="time" />
          </label>
          <label class="form-field">
            <span>Sábado: abre</span>
            <input v-model="clinic.saturdayOpenAt" class="form-field__input" type="time" />
          </label>
          <label class="form-field">
            <span>Sábado: fecha</span>
            <input v-model="clinic.saturdayCloseAt" class="form-field__input" type="time" />
          </label>
          <label class="form-field">
            <span>Duração do atendimento (minutos)</span>
            <input
              v-model.number="clinic.slotDurationMinutes"
              class="form-field__input"
              type="number"
              min="10"
              max="240"
              step="5"
            />
          </label>
        </div>
      </section>

      <section class="card form">
        <h2 class="section-title">Veterinário responsável</h2>
        <div class="form__grid">
          <label class="form-field">
            <span>Nome *</span>
            <input v-model="veterinarian.name" class="form-field__input" maxlength="120" />
          </label>
          <label class="form-field">
            <span>CRMV *</span>
            <input v-model="veterinarian.crmv" class="form-field__input" maxlength="30" />
          </label>
          <label class="form-field">
            <span>UF do CRMV *</span>
            <input v-model="veterinarian.crmvState" class="form-field__input" maxlength="2" />
          </label>
          <label class="form-field">
            <span>Especialidades</span>
            <input v-model="veterinarian.specialties" class="form-field__input" maxlength="500" />
          </label>
        </div>

        <div class="signature">
          <img
            v-if="signatureUrl"
            class="signature__image"
            :src="signatureUrl"
            alt="Assinatura ou carimbo do veterinário"
          />
          <label class="form-field">
            <span
              >Assinatura ou carimbo <span class="form-field__hint">(PNG, até 512 KB)</span></span
            >
            <input
              class="form-field__input"
              type="file"
              accept="image/png"
              :disabled="isUploadingSignature"
              @change="handleSignatureChange"
            />
            <span class="form-field__hint">Aparece no PDF do atendimento.</span>
          </label>
        </div>
      </section>

      <p v-if="errorMessage" class="notice notice--error" role="alert">⚠️ {{ errorMessage }}</p>
      <p v-if="successMessage" class="notice notice--success" role="status">{{ successMessage }}</p>

      <div class="form__actions">
        <button class="button button--primary" type="submit" :disabled="isSaving">
          {{ isSaving ? 'Salvando…' : 'Salvar alterações' }}
        </button>
      </div>
    </form>
  </AppShell>
</template>

<style scoped>
.signature {
  display: grid;
  gap: var(--space-3);
}

.signature__image {
  max-width: 12rem;
  max-height: 6rem;
  padding: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}
</style>
