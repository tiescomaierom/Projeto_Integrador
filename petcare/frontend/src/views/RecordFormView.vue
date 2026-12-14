<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import AppShell from '@/components/ui/AppShell.vue';
import { getErrorMessage, getErrorStatus } from '@/services/api-client';
import { PRODUCT_TYPE_LABELS, formatAge, todayInSaoPaulo } from '@/services/format';
import {
  createCareRecord,
  createVetVisit,
  createWeightRecord,
  fetchCareProducts,
  fetchPet,
} from '@/services/petcare-api';
import type { CareProduct, PetDetail } from '@/types/api';

// WF-13: cuidado preventivo, pesagem e consulta. Salvar volta para o WF-11.
const MAX_PRESCRIPTION_BYTES = 2 * 1024 * 1024;

const route = useRoute();
const router = useRouter();
const petId = Number(route.params.id);
const today = todayInSaoPaulo();

const tabs = [
  { id: 'care', label: '💉 Preventivo' },
  { id: 'weight', label: '⚖️ Pesagem' },
  { id: 'visit', label: '🩺 Consulta' },
] as const;
const activeTab = ref<(typeof tabs)[number]['id']>('care');

const pet = ref<PetDetail | null>(null);
const products = ref<CareProduct[]>([]);
const state = ref<'loading' | 'ready' | 'not-found' | 'error'>('loading');

const care = reactive({
  productId: null as number | null,
  appliedOn: today,
  doseNumber: 1,
  nextDueOn: '',
  batchNumber: '',
  veterinarianName: '',
  notes: '',
});
const weight = reactive({ weighedOn: today, weightKg: '', notes: '' });
const visit = reactive({
  visitedOn: today,
  reason: '',
  notes: '',
  veterinarianName: '',
  prescription: null as File | null,
});

const errorMessage = ref('');
const isSaving = ref(false);

const preventiveProducts = computed(() =>
  products.value.filter((product) => product.isActive && product.type !== 'medication'),
);

const loadData = async () => {
  state.value = 'loading';
  try {
    [pet.value, products.value] = await Promise.all([fetchPet(petId), fetchCareProducts()]);
    state.value = 'ready';
  } catch (error) {
    state.value = getErrorStatus(error) === 404 ? 'not-found' : 'error';
  }
};

const handleFileChange = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0] ?? null;
  errorMessage.value = '';
  if (file && file.type !== 'application/pdf') {
    errorMessage.value = 'A receita deve ser um arquivo PDF.';
    visit.prescription = null;
    return;
  }
  if (file && file.size > MAX_PRESCRIPTION_BYTES) {
    errorMessage.value = 'A receita deve ter no máximo 2 MB.';
    visit.prescription = null;
    return;
  }
  visit.prescription = file;
};

const validate = (): string => {
  if (activeTab.value === 'care') {
    if (!care.productId) return 'Escolha o produto aplicado.';
    if (!care.appliedOn || care.appliedOn > today)
      return 'A data de aplicação não pode ser futura.';
    if (care.doseNumber < 1) return 'A dose deve ser 1 ou mais.';
    if (care.nextDueOn && care.nextDueOn <= care.appliedOn) {
      return 'A próxima data deve ser depois da aplicação.';
    }
  }
  if (activeTab.value === 'weight') {
    const value = Number(String(weight.weightKg).replace(',', '.'));
    if (!weight.weighedOn || weight.weighedOn > today)
      return 'A data da pesagem não pode ser futura.';
    if (!Number.isFinite(value) || value < 0.05 || value > 150) {
      return 'Informe um peso entre 0,05 e 150 kg.';
    }
  }
  if (activeTab.value === 'visit') {
    if (!visit.visitedOn || visit.visitedOn > today)
      return 'A data da consulta não pode ser futura.';
    if (visit.notes.trim().length < 3) return 'Descreva o que foi feito no atendimento.';
    if (visit.veterinarianName.trim().length < 2) return 'Informe o veterinário responsável.';
  }
  return '';
};

const handleSubmit = async () => {
  errorMessage.value = validate();
  if (errorMessage.value || !pet.value) {
    return;
  }
  isSaving.value = true;
  try {
    if (activeTab.value === 'care') {
      await createCareRecord(petId, {
        productId: care.productId!,
        appliedOn: care.appliedOn,
        doseNumber: Number(care.doseNumber),
        nextDueOn: care.nextDueOn || undefined,
        batchNumber: care.batchNumber.trim() || undefined,
        veterinarianName: care.veterinarianName.trim() || undefined,
        notes: care.notes.trim() || undefined,
      });
    } else if (activeTab.value === 'weight') {
      await createWeightRecord(petId, {
        weighedOn: weight.weighedOn,
        weightKg: Number(String(weight.weightKg).replace(',', '.')),
        notes: weight.notes.trim() || undefined,
      });
    } else {
      await createVetVisit(petId, {
        visitedOn: visit.visitedOn,
        reason: visit.reason.trim() || undefined,
        notes: visit.notes.trim(),
        veterinarianName: visit.veterinarianName.trim(),
        prescription: visit.prescription,
      });
    }
    await router.push(`/clinica/tutores/${pet.value.tutorId}`);
  } catch (error) {
    errorMessage.value = getErrorMessage(error);
  } finally {
    isSaving.value = false;
  }
};

onMounted(loadData);
</script>

<template>
  <AppShell
    title="Registrar cuidado ou consulta"
    :subtitle="
      pet ? `${pet.name} • ${formatAge(pet.ageMonths)} • tutor: ${pet.tutorName}` : undefined
    "
  >
    <RouterLink v-if="pet" class="back-link" :to="`/clinica/tutores/${pet.tutorId}`">
      ← Voltar para o tutor
    </RouterLink>

    <p v-if="state === 'loading'" class="card" role="status">Carregando…</p>
    <p v-else-if="state === 'not-found'" class="card" role="alert">
      ⚠️ Pet não encontrado nesta clínica.
    </p>
    <div v-else-if="state === 'error'" class="card" role="alert">
      <p>⚠️ Não foi possível carregar os dados do pet.</p>
      <button class="button button--primary" type="button" @click="loadData">
        Tentar novamente
      </button>
    </div>

    <section v-else class="card record">
      <div class="record__tabs" role="tablist">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          class="record__tab"
          :class="{ 'record__tab--active': activeTab === tab.id }"
          :aria-selected="activeTab === tab.id"
          @click="
            activeTab = tab.id;
            errorMessage = '';
          "
        >
          {{ tab.label }}
        </button>
      </div>

      <form class="form" novalidate @submit.prevent="handleSubmit">
        <template v-if="activeTab === 'care'">
          <p v-if="preventiveProducts.length === 0" class="notice notice--warning">
            📦 O catálogo da clínica ainda não tem vacinas, vermífugos ou antipulgas ativos.
          </p>
          <label class="form-field">
            <span>Produto aplicado *</span>
            <select v-model="care.productId" class="form-field__input">
              <option :value="null" disabled>Selecione</option>
              <option v-for="product in preventiveProducts" :key="product.id" :value="product.id">
                {{ PRODUCT_TYPE_LABELS[product.type] }}: {{ product.name }}
              </option>
            </select>
          </label>
          <div class="form__grid">
            <label class="form-field">
              <span>Data da aplicação *</span>
              <input v-model="care.appliedOn" class="form-field__input" type="date" :max="today" />
            </label>
            <label class="form-field">
              <span>Número da dose *</span>
              <input
                v-model.number="care.doseNumber"
                class="form-field__input"
                type="number"
                min="1"
                max="20"
              />
            </label>
            <label class="form-field">
              <span>Próxima data <span class="form-field__hint">(confirmada pelo vet)</span></span>
              <input
                v-model="care.nextDueOn"
                class="form-field__input"
                type="date"
                :min="care.appliedOn"
              />
            </label>
            <label class="form-field">
              <span>Lote <span class="form-field__hint">(opcional)</span></span>
              <input v-model="care.batchNumber" class="form-field__input" maxlength="80" />
            </label>
            <label class="form-field">
              <span>Veterinário(a) <span class="form-field__hint">(opcional)</span></span>
              <input v-model="care.veterinarianName" class="form-field__input" maxlength="120" />
            </label>
          </div>
          <label class="form-field">
            <span>Observações <span class="form-field__hint">(opcional)</span></span>
            <textarea v-model="care.notes" class="form-field__input" rows="3" maxlength="500" />
          </label>
        </template>

        <template v-else-if="activeTab === 'weight'">
          <div class="form__grid">
            <label class="form-field">
              <span>Data da pesagem *</span>
              <input
                v-model="weight.weighedOn"
                class="form-field__input"
                type="date"
                :max="today"
              />
            </label>
            <label class="form-field">
              <span>Peso (kg) *</span>
              <input
                v-model="weight.weightKg"
                class="form-field__input"
                inputmode="decimal"
                placeholder="Ex.: 12,4"
              />
            </label>
          </div>
          <label class="form-field">
            <span>Observações <span class="form-field__hint">(opcional)</span></span>
            <textarea v-model="weight.notes" class="form-field__input" rows="3" maxlength="500" />
          </label>
        </template>

        <template v-else>
          <div class="form__grid">
            <label class="form-field">
              <span>Data da consulta *</span>
              <input v-model="visit.visitedOn" class="form-field__input" type="date" :max="today" />
            </label>
            <label class="form-field">
              <span>Veterinário(a) responsável *</span>
              <input v-model="visit.veterinarianName" class="form-field__input" maxlength="120" />
            </label>
          </div>
          <label class="form-field">
            <span>Motivo <span class="form-field__hint">(opcional)</span></span>
            <input v-model="visit.reason" class="form-field__input" maxlength="160" />
          </label>
          <label class="form-field">
            <span>O que foi feito no atendimento *</span>
            <textarea v-model="visit.notes" class="form-field__input" rows="5" maxlength="5000" />
          </label>
          <label class="form-field">
            <span>Receita <span class="form-field__hint">(PDF, até 2 MB, opcional)</span></span>
            <input
              class="form-field__input"
              type="file"
              accept="application/pdf"
              @change="handleFileChange"
            />
          </label>
          <p class="muted">
            ℹ️ A receita fica no histórico de consultas do pet para o tutor baixar. O sistema não lê
            o conteúdo do arquivo.
          </p>
        </template>

        <p v-if="errorMessage" class="notice notice--error" role="alert">⚠️ {{ errorMessage }}</p>

        <div class="form__actions">
          <button class="button button--primary" type="submit" :disabled="isSaving">
            {{ isSaving ? 'Salvando…' : 'Salvar registro' }}
          </button>
        </div>
      </form>
    </section>
  </AppShell>
</template>

<style scoped>
.back-link {
  color: var(--color-purple-700);
  font-weight: 800;
}

.record {
  display: grid;
  gap: var(--space-4);
}

.record__tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-1);
  padding: var(--space-1);
  border-radius: var(--radius-sm);
  background: var(--color-purple-100);
}

.record__tab {
  min-height: 2.75rem;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-purple-900);
  font-size: var(--font-size-sm);
  font-weight: 800;
}

.record__tab--active {
  background: var(--gradient-cta);
}
</style>
