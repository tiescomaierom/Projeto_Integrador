<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import TemporaryPasswordNotice from '@/components/tutors/TemporaryPasswordNotice.vue';
import TutorForm from '@/components/tutors/TutorForm.vue';
import AppShell from '@/components/ui/AppShell.vue';
import { getErrorMessage } from '@/services/api-client';
import { createTutor, fetchTutors } from '@/services/petcare-api';
import type { TutorInput, TutorListItem, TutorWithTemporaryPassword } from '@/types/api';

const tutors = ref<TutorListItem[]>([]);
const state = ref<'loading' | 'ready' | 'error'>('loading');
const search = ref('');

const isFormOpen = ref(false);
const isSaving = ref(false);
const saveError = ref('');
const created = ref<TutorWithTemporaryPassword | null>(null);

const loadTutors = async () => {
  state.value = 'loading';
  try {
    tutors.value = await fetchTutors(search.value.trim() || undefined);
    state.value = 'ready';
  } catch {
    state.value = 'error';
  }
};

const handleCreate = async (payload: TutorInput) => {
  isSaving.value = true;
  saveError.value = '';
  try {
    created.value = await createTutor(payload);
    isFormOpen.value = false;
    await loadTutors();
  } catch (error) {
    saveError.value = getErrorMessage(error);
  } finally {
    isSaving.value = false;
  }
};

onMounted(loadTutors);
</script>

<template>
  <AppShell title="Tutores" subtitle="Cadastro e busca de tutores da clínica">
    <TemporaryPasswordNotice
      v-if="created"
      :tutor-name="created.tutor.name"
      :password="created.temporaryPassword"
      @close="created = null"
    />

    <section v-if="isFormOpen" class="card">
      <h2 class="section-title">Novo tutor</h2>
      <p v-if="saveError" class="notice notice--error tutors__error" role="alert">
        ⚠️ {{ saveError }}
      </p>
      <TutorForm
        submit-label="Cadastrar tutor"
        :submitting="isSaving"
        @submit="handleCreate"
        @cancel="isFormOpen = false"
      />
    </section>

    <section class="card tutors">
      <div class="tutors__toolbar">
        <form class="tutors__search" role="search" @submit.prevent="loadTutors">
          <input
            v-model="search"
            class="form-field__input"
            placeholder="Buscar por nome, e-mail ou CPF"
            aria-label="Buscar tutor"
          />
          <button class="button button--secondary" type="submit">Buscar</button>
        </form>
        <button
          v-if="!isFormOpen"
          class="button button--primary"
          type="button"
          @click="isFormOpen = true"
        >
          + Novo tutor
        </button>
      </div>

      <p v-if="state === 'loading'" role="status">Carregando tutores…</p>
      <div v-else-if="state === 'error'" role="alert">
        <p>⚠️ Não foi possível carregar os tutores.</p>
        <button class="button button--primary" type="button" @click="loadTutors">
          Tentar novamente
        </button>
      </div>
      <p v-else-if="tutors.length === 0">
        {{ search ? 'Nenhum tutor encontrado para esta busca.' : 'Nenhum tutor cadastrado ainda.' }}
      </p>
      <ul v-else class="tutors__list">
        <li v-for="tutor in tutors" :key="tutor.id">
          <RouterLink class="tutors__item" :to="`/clinica/tutores/${tutor.id}`">
            <div>
              <strong>{{ tutor.name }}</strong>
              <p class="muted">CPF {{ tutor.cpf }} • {{ tutor.whatsapp }}</p>
            </div>
            <span class="tutors__pets">
              🐾 {{ tutor.petsCount }} {{ tutor.petsCount === 1 ? 'pet' : 'pets' }}
            </span>
          </RouterLink>
        </li>
      </ul>
    </section>
  </AppShell>
</template>

<style scoped>
.tutors {
  display: grid;
  gap: var(--space-4);
}

.tutors__error {
  margin-bottom: var(--space-3);
}

.tutors__toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  justify-content: space-between;
}

.tutors__search {
  display: flex;
  flex: 1 1 18rem;
  gap: var(--space-2);
}

.tutors__list {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.tutors__item {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-4);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text);
  text-decoration: none;
}

.tutors__item:hover {
  border-color: var(--color-purple-500);
}

.tutors__pets {
  font-weight: 800;
}
</style>
