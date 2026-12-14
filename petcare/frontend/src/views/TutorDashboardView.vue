<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import CarePlanPanel from '@/components/care/CarePlanPanel.vue';
import UpcomingCareList from '@/components/care/UpcomingCareList.vue';
import WeightChart from '@/components/charts/WeightChart.vue';
import PetTimeline from '@/components/pets/PetTimeline.vue';
import AppShell from '@/components/ui/AppShell.vue';
import { SEX_LABELS, SIZE_LABELS, formatAge, formatDate } from '@/services/format';
import {
  fetchCarePlan,
  fetchNotifications,
  fetchPets,
  fetchTimeline,
  fetchUpcomingCare,
  fetchWeights,
  markNotificationAsRead,
} from '@/services/petcare-api';
import { useAuthStore } from '@/stores/auth';
import type {
  CarePlan,
  NotificationItem,
  Pet,
  TimelineEntry,
  UpcomingCareItem,
  WeightPoint,
} from '@/types/api';

const tabs = [
  { id: 'timeline', label: 'Histórico' },
  { id: 'weight', label: 'Peso' },
  { id: 'plan', label: 'Plano de cuidados' },
  { id: 'care', label: 'Próximos cuidados' },
] as const;

const auth = useAuthStore();

const pets = ref<Pet[]>([]);
const notifications = ref<NotificationItem[]>([]);
const state = ref<'loading' | 'ready' | 'error'>('loading');
const selectedPetId = ref<number | null>(null);
const activeTab = ref<(typeof tabs)[number]['id']>('timeline');

// Dados do pet selecionado (carregados ao trocar de pet)
const timeline = ref<TimelineEntry[]>([]);
const weights = ref<WeightPoint[]>([]);
const upcomingCare = ref<UpcomingCareItem[]>([]);
const carePlan = ref<CarePlan | null>(null);
const petState = ref<'idle' | 'loading' | 'ready' | 'error'>('idle');

const selectedPet = computed(() => pets.value.find((pet) => pet.id === selectedPetId.value));
const unreadNotifications = computed(() => notifications.value.filter((item) => !item.read));

const describePet = (pet: Pet): string =>
  [
    pet.species.name,
    pet.breed?.name ?? 'Sem raça definida',
    SEX_LABELS[pet.sex],
    pet.sizeCategory ? SIZE_LABELS[pet.sizeCategory] : null,
  ]
    .filter(Boolean)
    .join(' • ');

const loadDashboard = async () => {
  state.value = 'loading';
  try {
    const [petList, notificationList] = await Promise.all([fetchPets(), fetchNotifications()]);
    pets.value = petList;
    notifications.value = notificationList;
    selectedPetId.value = petList[0]?.id ?? null;
    state.value = 'ready';
  } catch {
    state.value = 'error';
  }
};

const loadPetData = async (petId: number) => {
  petState.value = 'loading';
  try {
    [timeline.value, weights.value, upcomingCare.value, carePlan.value] = await Promise.all([
      fetchTimeline(petId),
      fetchWeights(petId),
      fetchUpcomingCare(petId),
      fetchCarePlan(petId),
    ]);
    petState.value = 'ready';
  } catch {
    petState.value = 'error';
  }
};

const handleMarkAsRead = async (notification: NotificationItem) => {
  try {
    const updated = await markNotificationAsRead(notification.id);
    notifications.value = notifications.value.map((item) =>
      item.id === updated.id ? updated : item,
    );
  } catch {
    // Sem impacto no restante do painel; a notificação continua visível
  }
};

watch(selectedPetId, (petId) => {
  if (petId) {
    void loadPetData(petId);
  }
});

onMounted(loadDashboard);
</script>

<template>
  <AppShell :title="`Olá, ${auth.user?.name ?? ''}`" subtitle="Saúde e histórico dos seus pets">
    <div v-if="state === 'error'" class="card" role="alert">
      <p>⚠️ Não foi possível carregar o painel.</p>
      <button class="button button--primary" type="button" @click="loadDashboard">
        Tentar novamente
      </button>
    </div>
    <p v-else-if="state === 'loading'" class="card" role="status">Carregando seus pets…</p>
    <p v-else-if="pets.length === 0" class="card">
      🐾 Nenhum pet cadastrado ainda. A clínica cadastra os pets no atendimento.
    </p>

    <template v-else>
      <section v-if="unreadNotifications.length" class="dashboard__alerts">
        <h2 class="dashboard__alerts-title">🔔 Lembretes</h2>
        <ul class="dashboard__alerts-list">
          <li
            v-for="notification in unreadNotifications"
            :key="notification.id"
            class="dashboard__alert"
          >
            <div>
              <strong>{{ notification.title }}</strong>
              <p>{{ notification.message }}</p>
            </div>
            <button
              class="button button--secondary button--small"
              type="button"
              @click="handleMarkAsRead(notification)"
            >
              ✓ Lida
            </button>
          </li>
        </ul>
      </section>

      <nav class="dashboard__pets" aria-label="Selecionar pet">
        <button
          v-for="pet in pets"
          :key="pet.id"
          type="button"
          class="dashboard__pet"
          :class="{ 'dashboard__pet--active': pet.id === selectedPetId }"
          :aria-pressed="pet.id === selectedPetId"
          @click="selectedPetId = pet.id"
        >
          <strong>{{ pet.name }}</strong>
          <span>{{ describePet(pet) }}</span>
        </button>
      </nav>

      <section v-if="selectedPet" class="card">
        <h2>{{ selectedPet.name }}</h2>
        <p class="muted">
          Nascimento: {{ formatDate(selectedPet.birthDate) }}
          {{ selectedPet.birthDateIsEstimated ? '(estimada)' : '' }} •
          {{ formatAge(selectedPet.ageMonths) }} • 🔒 Somente leitura
        </p>

        <div class="dashboard__tabs" role="tablist">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            role="tab"
            class="dashboard__tab"
            :class="{ 'dashboard__tab--active': activeTab === tab.id }"
            :aria-selected="activeTab === tab.id"
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>

        <p v-if="petState === 'loading'" role="status">Carregando dados do pet…</p>
        <div v-else-if="petState === 'error'" role="alert">
          <p>⚠️ Não foi possível carregar os dados deste pet.</p>
          <button class="button button--primary" type="button" @click="loadPetData(selectedPet.id)">
            Tentar novamente
          </button>
        </div>
        <template v-else>
          <PetTimeline v-if="activeTab === 'timeline'" :entries="timeline" />
          <WeightChart
            v-else-if="activeTab === 'weight'"
            :key="selectedPet.id"
            :records="weights"
          />
          <CarePlanPanel v-else-if="activeTab === 'plan' && carePlan" :plan="carePlan" />
          <UpcomingCareList v-else :items="upcomingCare" />
        </template>
      </section>
    </template>
  </AppShell>
</template>

<style scoped>
.dashboard__alerts {
  padding: var(--space-4);
  border: 2px solid var(--color-yellow-500);
  border-radius: var(--radius-md);
  background: var(--color-yellow-100);
}

.dashboard__alerts-title {
  font-size: var(--font-size-md);
}

.dashboard__alerts-list {
  margin: var(--space-2) 0 0;
  padding: 0;
  list-style: none;
}

.dashboard__alert {
  display: flex;
  gap: var(--space-2);
  align-items: center;
  justify-content: space-between;
  margin-top: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.dashboard__pets {
  display: grid;
  gap: var(--space-3);
}

.dashboard__pet {
  display: grid;
  padding: var(--space-3) var(--space-4);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  text-align: left;
}

.dashboard__pet--active {
  border-color: var(--color-purple-500);
  background: var(--color-purple-100);
}

.dashboard__tabs {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-1);
  margin: var(--space-4) 0;
  padding: var(--space-1);
  border-radius: var(--radius-sm);
  background: var(--color-purple-100);
}

.dashboard__tab {
  min-height: 2.75rem;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-purple-900);
  font-size: var(--font-size-sm);
  font-weight: 800;
}

.dashboard__tab--active {
  background: var(--gradient-cta);
}

@media (min-width: 40rem) {
  .dashboard__tabs {
    grid-template-columns: repeat(4, 1fr);
  }

  .dashboard__pets {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
