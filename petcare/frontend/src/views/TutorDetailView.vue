<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import TemporaryPasswordNotice from '@/components/tutors/TemporaryPasswordNotice.vue';
import TutorForm from '@/components/tutors/TutorForm.vue';
import AppShell from '@/components/ui/AppShell.vue';
import { getErrorMessage, getErrorStatus } from '@/services/api-client';
import {
  SEX_LABELS,
  SIZE_LABELS,
  buildWhatsappLink,
  formatAge,
  formatDate,
} from '@/services/format';
import { fetchTutor, resetTutorPassword, updateTutor } from '@/services/petcare-api';
import { useAuthStore } from '@/stores/auth';
import type { Pet, TutorDetail, TutorInput, TutorWithTemporaryPassword } from '@/types/api';

// WF-11: tutor com seus pets
const route = useRoute();
const auth = useAuthStore();
const tutorId = Number(route.params.id);

const detail = ref<TutorDetail | null>(null);
const state = ref<'loading' | 'ready' | 'not-found' | 'error'>('loading');

const isEditing = ref(false);
const isSaving = ref(false);
const actionError = ref('');
const resetResult = ref<TutorWithTemporaryPassword | null>(null);
const isResetting = ref(false);

const loadTutor = async () => {
  state.value = 'loading';
  try {
    detail.value = await fetchTutor(tutorId);
    state.value = 'ready';
  } catch (error) {
    state.value = getErrorStatus(error) === 404 ? 'not-found' : 'error';
  }
};

const handleUpdate = async (payload: TutorInput) => {
  if (!detail.value) {
    return;
  }
  isSaving.value = true;
  actionError.value = '';
  try {
    // O CPF não é alterado por aqui (chega mascarado da API)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { cpf, ...changes } = payload;
    detail.value.tutor = await updateTutor(tutorId, changes);
    isEditing.value = false;
  } catch (error) {
    actionError.value = getErrorMessage(error);
  } finally {
    isSaving.value = false;
  }
};

const handleResetPassword = async () => {
  if (!window.confirm('Gerar uma nova senha provisória para este tutor?')) {
    return;
  }
  isResetting.value = true;
  actionError.value = '';
  try {
    resetResult.value = await resetTutorPassword(tutorId);
  } catch (error) {
    actionError.value = getErrorMessage(error);
  } finally {
    isResetting.value = false;
  }
};

// Mensagem pronta para a clínica enviar manualmente (D-016: sem API do WhatsApp)
const whatsappLink = computed(() => {
  const tutor = detail.value?.tutor;
  if (!tutor?.whatsapp) {
    return null;
  }
  const loginUrl = `${window.location.origin}${auth.loginPath}`;
  return buildWhatsappLink(
    tutor.whatsapp,
    `Olá, ${tutor.name}! Aqui é da ${auth.user?.clinic?.name ?? 'clínica'}. ` +
      `Acesse o histórico dos seus pets em ${loginUrl}`,
  );
});

const describePet = (pet: Pet): string =>
  [
    pet.species.name,
    pet.breed?.name ?? 'Sem raça definida',
    SEX_LABELS[pet.sex],
    pet.sizeCategory ? `Porte ${SIZE_LABELS[pet.sizeCategory].toLowerCase()}` : null,
  ]
    .filter(Boolean)
    .join(' • ');

onMounted(loadTutor);
</script>

<template>
  <AppShell :title="detail?.tutor.name ?? 'Tutor'" subtitle="Dados do tutor e seus pets">
    <RouterLink class="back-link" to="/clinica/tutores">← Voltar para tutores</RouterLink>

    <p v-if="state === 'loading'" class="card" role="status">Carregando tutor…</p>
    <p v-else-if="state === 'not-found'" class="card" role="alert">
      ⚠️ Tutor não encontrado nesta clínica.
    </p>
    <div v-else-if="state === 'error' || !detail" class="card" role="alert">
      <p>⚠️ Não foi possível carregar o tutor.</p>
      <button class="button button--primary" type="button" @click="loadTutor">
        Tentar novamente
      </button>
    </div>

    <template v-else>
      <TemporaryPasswordNotice
        v-if="resetResult"
        :tutor-name="resetResult.tutor.name"
        :password="resetResult.temporaryPassword"
        @close="resetResult = null"
      />
      <p v-if="actionError" class="notice notice--error" role="alert">⚠️ {{ actionError }}</p>

      <section class="card">
        <div class="tutor__header">
          <h2 class="section-title">Dados do tutor</h2>
          <div v-if="!isEditing" class="tutor__actions">
            <a
              v-if="whatsappLink"
              class="button button--secondary button--small tutor__link"
              :href="whatsappLink"
              target="_blank"
              rel="noopener noreferrer"
            >
              💬 WhatsApp
            </a>
            <button
              class="button button--secondary button--small"
              type="button"
              @click="isEditing = true"
            >
              ✏️ Editar
            </button>
            <button
              class="button button--secondary button--small"
              type="button"
              :disabled="isResetting"
              @click="handleResetPassword"
            >
              🔑 Redefinir senha
            </button>
          </div>
        </div>

        <TutorForm
          v-if="isEditing"
          editing
          submit-label="Salvar alterações"
          :submitting="isSaving"
          :initial="{
            name: detail.tutor.name,
            whatsapp: detail.tutor.whatsapp ?? '',
            email: detail.tutor.email,
            address: detail.tutor.address,
            notifyVaccineWhatsapp: detail.tutor.notifyVaccineWhatsapp,
            notifyVisitEmail: detail.tutor.notifyVisitEmail,
          }"
          @submit="handleUpdate"
          @cancel="isEditing = false"
        />
        <dl v-else class="tutor__data">
          <div>
            <dt>CPF</dt>
            <dd>{{ detail.tutor.cpf }}</dd>
          </div>
          <div>
            <dt>WhatsApp</dt>
            <dd>{{ detail.tutor.whatsapp }}</dd>
          </div>
          <div>
            <dt>E-mail</dt>
            <dd>{{ detail.tutor.email ?? 'Não informado' }}</dd>
          </div>
          <div>
            <dt>Endereço</dt>
            <dd>{{ detail.tutor.address ?? 'Não informado' }}</dd>
          </div>
          <div>
            <dt>Avisos</dt>
            <dd>
              {{ detail.tutor.notifyVaccineWhatsapp ? '✅' : '❌' }} WhatsApp •
              {{ detail.tutor.notifyVisitEmail ? '✅' : '❌' }} E-mail
            </dd>
          </div>
          <div>
            <dt>Acesso</dt>
            <dd>
              {{ detail.tutor.mustChangePassword ? '⏳ Senha provisória pendente' : '✅ Ativo' }}
            </dd>
          </div>
        </dl>
      </section>

      <section class="card">
        <div class="tutor__header">
          <h2 class="section-title">Pets</h2>
          <RouterLink
            class="button button--primary tutor__link"
            :to="`/clinica/tutores/${tutorId}/pets/novo`"
          >
            + Novo pet
          </RouterLink>
        </div>

        <p v-if="detail.pets.length === 0">🐾 Nenhum pet cadastrado para este tutor.</p>
        <ul v-else class="tutor__pets">
          <li v-for="pet in detail.pets" :key="pet.id" class="tutor__pet">
            <div>
              <strong>{{ pet.name }}</strong>
              <p class="muted">{{ describePet(pet) }}</p>
              <p class="muted">
                Nascimento: {{ formatDate(pet.birthDate) }} • {{ formatAge(pet.ageMonths) }}
              </p>
            </div>
            <RouterLink
              class="button button--secondary button--small tutor__link"
              :to="`/clinica/pets/${pet.id}/registros/novo`"
            >
              + Registrar cuidado/consulta
            </RouterLink>
          </li>
        </ul>
      </section>
    </template>
  </AppShell>
</template>

<style scoped>
.back-link {
  color: var(--color-purple-700);
  font-weight: 800;
}

.tutor__header {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-3);
}

.tutor__header .section-title {
  margin: 0;
}

.tutor__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.tutor__link {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
}

.tutor__data {
  display: grid;
  gap: var(--space-3);
  margin: 0;
}

.tutor__data dt {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: 700;
}

.tutor__data dd {
  margin: 0;
}

.tutor__pets {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.tutor__pet {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-4);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-sm);
}

@media (min-width: 40rem) {
  .tutor__data {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
