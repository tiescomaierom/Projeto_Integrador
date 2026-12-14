<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import AppShell from '@/components/ui/AppShell.vue';
import { getErrorMessage } from '@/services/api-client';
import { SEX_LABELS, SIZE_LABELS, formatAge, formatDate, todayInSaoPaulo } from '@/services/format';
import { createPet, fetchBreeds, fetchSpecies, fetchTutor } from '@/services/petcare-api';
import type { Breed, SizeCategory, Species } from '@/types/api';

// WF-12: no MVP o wizard atende só cães (D-013). Porte obrigatório, raça opcional.
const route = useRoute();
const router = useRouter();
const tutorId = Number(route.params.id);

const steps = ['Identificação', 'Raça e porte', 'Nascimento', 'Saúde e revisão'] as const;
const step = ref(0);
const today = todayInSaoPaulo();

const dog = ref<Species | null>(null);
const breeds = ref<Breed[]>([]);
const tutorName = ref('');
const state = ref<'loading' | 'ready' | 'error'>('loading');
const loadError = ref('');

const form = reactive({
  name: '',
  sex: '' as '' | 'male' | 'female',
  breedId: null as number | null,
  sizeCategory: '' as '' | SizeCategory,
  birthDate: '',
  birthDateIsEstimated: false,
  neutered: false,
  specialNeed: '',
  microchipCode: '',
  notes: '',
});
const stepError = ref('');
const isSaving = ref(false);

const sizeOptions = Object.entries(SIZE_LABELS) as [SizeCategory, string][];

// Só para mostrar na tela; quem calcula de verdade é a API
const ageMonths = computed(() => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.birthDate) || form.birthDate > today) {
    return null;
  }
  const [birthYear, birthMonth, birthDay] = form.birthDate.split('-').map(Number);
  const [year, month, day] = today.split('-').map(Number);
  const months = (year! - birthYear!) * 12 + (month! - birthMonth!) - (day! < birthDay! ? 1 : 0);
  return Math.max(months, 0);
});

const selectedBreed = computed(() => breeds.value.find((breed) => breed.id === form.breedId));

const loadData = async () => {
  state.value = 'loading';
  try {
    const [species, tutor] = await Promise.all([fetchSpecies(), fetchTutor(tutorId)]);
    tutorName.value = tutor.tutor.name;
    dog.value = species.find((item) => item.code === 'dog') ?? null;
    if (!dog.value) {
      loadError.value = 'A espécie "cão" não está cadastrada. Fale com o suporte (dev).';
      state.value = 'error';
      return;
    }
    breeds.value = await fetchBreeds(dog.value.id);
    state.value = 'ready';
  } catch (error) {
    loadError.value = getErrorMessage(error, 'Não foi possível carregar os dados do cadastro.');
    state.value = 'error';
  }
};

// Ao escolher a raça, sugere o porte cadastrado no catálogo (o admin pode trocar)
const handleBreedChange = () => {
  if (selectedBreed.value?.sizeCategory) {
    form.sizeCategory = selectedBreed.value.sizeCategory;
  }
};

const validateStep = (): string => {
  if (step.value === 0) {
    if (!form.name.trim()) return 'Informe o nome do pet.';
    if (!form.sex) return 'Informe o sexo do pet.';
  }
  if (step.value === 1 && !form.sizeCategory) {
    return 'Informe o porte do cão.';
  }
  if (step.value === 2) {
    if (!form.birthDate) return 'Informe a data de nascimento (pode ser estimada).';
    if (form.birthDate > today) return 'A data de nascimento não pode ser futura.';
  }
  return '';
};

const goNext = () => {
  stepError.value = validateStep();
  if (!stepError.value) {
    step.value += 1;
  }
};

const goBack = () => {
  stepError.value = '';
  step.value -= 1;
};

const handleSubmit = async () => {
  if (!dog.value || !form.sex || !form.sizeCategory) {
    return;
  }
  isSaving.value = true;
  stepError.value = '';
  try {
    await createPet(tutorId, {
      name: form.name.trim(),
      speciesId: dog.value.id,
      breedId: form.breedId,
      sex: form.sex,
      birthDate: form.birthDate,
      birthDateIsEstimated: form.birthDateIsEstimated,
      sizeCategory: form.sizeCategory,
      neutered: form.neutered,
      specialNeed: form.specialNeed.trim() || null,
      microchipCode: form.microchipCode.trim() || null,
      notes: form.notes.trim() || null,
    });
    // Ao concluir, volta para o WF-11
    await router.push(`/clinica/tutores/${tutorId}`);
  } catch (error) {
    stepError.value = getErrorMessage(error);
  } finally {
    isSaving.value = false;
  }
};

onMounted(loadData);
</script>

<template>
  <AppShell title="Novo pet" :subtitle="tutorName ? `Tutor: ${tutorName}` : undefined">
    <RouterLink class="back-link" :to="`/clinica/tutores/${tutorId}`"
      >← Voltar para o tutor</RouterLink
    >

    <p v-if="state === 'loading'" class="card" role="status">Carregando…</p>
    <div v-else-if="state === 'error'" class="card" role="alert">
      <p>⚠️ {{ loadError }}</p>
      <button class="button button--primary" type="button" @click="loadData">
        Tentar novamente
      </button>
    </div>

    <section v-else class="card wizard">
      <ol class="wizard__steps">
        <li
          v-for="(label, index) in steps"
          :key="label"
          class="wizard__step"
          :class="{
            'wizard__step--active': index === step,
            'wizard__step--done': index < step,
          }"
          :aria-current="index === step ? 'step' : undefined"
        >
          <span class="wizard__number">{{ index < step ? '✓' : index + 1 }}</span>
          {{ label }}
        </li>
      </ol>

      <form
        class="form"
        novalidate
        @submit.prevent="step === steps.length - 1 ? handleSubmit() : goNext()"
      >
        <template v-if="step === 0">
          <p class="notice">🐶 Nesta versão o cadastro atende somente cães.</p>
          <label class="form-field">
            <span>Nome do pet *</span>
            <input v-model="form.name" class="form-field__input" maxlength="80" />
          </label>
          <fieldset class="wizard__options">
            <legend>Sexo *</legend>
            <label v-for="(label, value) in SEX_LABELS" :key="value" class="form-check">
              <input v-model="form.sex" type="radio" name="sex" :value="value" />
              {{ label }}
            </label>
          </fieldset>
        </template>

        <template v-else-if="step === 1">
          <label class="form-field">
            <span>Raça <span class="form-field__hint">(opcional)</span></span>
            <select v-model="form.breedId" class="form-field__input" @change="handleBreedChange">
              <option :value="null">Sem raça definida / não está no catálogo</option>
              <option v-for="breed in breeds" :key="breed.id" :value="breed.id">
                {{ breed.name }}
              </option>
            </select>
            <span v-if="breeds.length === 0" class="form-field__hint">
              O catálogo da clínica ainda não tem raças de cães.
            </span>
          </label>
          <fieldset class="wizard__options">
            <legend>Porte *</legend>
            <label v-for="[value, label] in sizeOptions" :key="value" class="form-check">
              <input v-model="form.sizeCategory" type="radio" name="size" :value="value" />
              {{ label }}
            </label>
          </fieldset>
        </template>

        <template v-else-if="step === 2">
          <label class="form-field">
            <span>Data de nascimento *</span>
            <input v-model="form.birthDate" class="form-field__input" type="date" :max="today" />
          </label>
          <label class="form-check">
            <input v-model="form.birthDateIsEstimated" type="checkbox" />
            Data estimada (tutor não sabe o dia exato)
          </label>
          <p v-if="ageMonths !== null" class="notice">
            🎂 Idade calculada: <strong>{{ formatAge(ageMonths) }}</strong>. O estágio de vida é
            definido pela idade, conforme o catálogo da clínica.
          </p>
        </template>

        <template v-else>
          <label class="form-check">
            <input v-model="form.neutered" type="checkbox" />
            Castrado(a)
          </label>
          <div class="form__grid">
            <label class="form-field">
              <span>Necessidade especial <span class="form-field__hint">(opcional)</span></span>
              <input v-model="form.specialNeed" class="form-field__input" maxlength="100" />
            </label>
            <label class="form-field">
              <span>Microchip <span class="form-field__hint">(opcional)</span></span>
              <input v-model="form.microchipCode" class="form-field__input" maxlength="30" />
            </label>
          </div>
          <label class="form-field">
            <span>Observações <span class="form-field__hint">(opcional)</span></span>
            <textarea v-model="form.notes" class="form-field__input" rows="3" maxlength="500" />
          </label>

          <dl class="wizard__summary">
            <dt>Nome</dt>
            <dd>{{ form.name }}</dd>
            <dt>Sexo</dt>
            <dd>{{ form.sex ? SEX_LABELS[form.sex] : '—' }}</dd>
            <dt>Raça</dt>
            <dd>{{ selectedBreed?.name ?? 'Sem raça definida' }}</dd>
            <dt>Porte</dt>
            <dd>{{ form.sizeCategory ? SIZE_LABELS[form.sizeCategory] : '—' }}</dd>
            <dt>Nascimento</dt>
            <dd>
              {{ form.birthDate ? formatDate(form.birthDate) : '—' }}
              {{ form.birthDateIsEstimated ? '(estimada)' : '' }}
            </dd>
          </dl>
        </template>

        <p v-if="stepError" class="notice notice--error" role="alert">⚠️ {{ stepError }}</p>

        <div class="form__actions">
          <button v-if="step > 0" class="button button--secondary" type="button" @click="goBack">
            ← Voltar
          </button>
          <button class="button button--primary" type="submit" :disabled="isSaving">
            {{ step < steps.length - 1 ? 'Continuar →' : isSaving ? 'Salvando…' : 'Cadastrar pet' }}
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

.wizard {
  display: grid;
  gap: var(--space-6);
}

.wizard__steps {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.wizard__step {
  display: flex;
  gap: var(--space-2);
  align-items: center;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: 700;
}

.wizard__step--active {
  color: var(--color-purple-900);
}

.wizard__number {
  display: inline-grid;
  width: 1.75rem;
  height: 1.75rem;
  place-items: center;
  border-radius: var(--radius-pill);
  background: var(--color-purple-100);
}

.wizard__step--active .wizard__number {
  background: var(--gradient-cta);
}

.wizard__step--done .wizard__number {
  background: var(--status-up-to-date-bg);
  color: var(--status-up-to-date-text);
}

.wizard__options {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.wizard__options legend {
  padding: 0 var(--space-1);
  font-weight: 800;
}

.wizard__summary {
  display: grid;
  grid-template-columns: 8rem 1fr;
  gap: var(--space-1) var(--space-3);
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  background: var(--color-purple-50);
}

.wizard__summary dt {
  color: var(--color-text-muted);
  font-weight: 700;
}

.wizard__summary dd {
  margin: 0;
}

@media (min-width: 40rem) {
  .wizard__steps {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>
