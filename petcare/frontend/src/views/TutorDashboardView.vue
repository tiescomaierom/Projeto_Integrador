<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import CarePlanList from '@/components/care/CarePlanList.vue';
import WeightChart from '@/components/charts/WeightChart.vue';
import PetTimeline from '@/components/pets/PetTimeline.vue';
import { formatDate } from '@/services/format';
import { fetchTutorDashboard } from '@/services/tutor-mock';
import type { TutorDashboard } from '@/types/pet';

const tabs = [
  { id: 'timeline', label: 'Linha do tempo' },
  { id: 'weight', label: 'Peso' },
  { id: 'plan', label: 'Plano de cuidados' },
] as const;

const dashboard = ref<TutorDashboard | null>(null);
const hasError = ref(false);
const selectedPetId = ref<number | null>(null);
const activeTab = ref<(typeof tabs)[number]['id']>('timeline');

const selectedPet = computed(() =>
  dashboard.value?.pets.find((pet) => pet.id === selectedPetId.value),
);

const loadDashboard = async () => {
  hasError.value = false;
  try {
    dashboard.value = await fetchTutorDashboard();
    selectedPetId.value = dashboard.value.pets[0]?.id ?? null;
  } catch {
    hasError.value = true;
  }
};

onMounted(loadDashboard);
</script>

<template>
  <div class="dashboard">
    <header class="dashboard__header">
      <div class="dashboard__container dashboard__bar">
        <div>
          <p class="dashboard__brand">🐾 PetCare • Demonstração</p>
          <h1 class="dashboard__greeting">Olá{{ dashboard ? `, ${dashboard.tutorName}` : '' }}</h1>
        </div>
        <RouterLink class="dashboard__exit" to="/clinica-demo/login">Sair</RouterLink>
      </div>
    </header>

    <main class="dashboard__container dashboard__content">
      <div v-if="hasError" class="card" role="alert">
        <p>⚠️ Não foi possível carregar o painel.</p>
        <button class="button button--primary" type="button" @click="loadDashboard">
          Tentar novamente
        </button>
      </div>
      <p v-else-if="!dashboard" class="card" role="status">Carregando seus pets…</p>
      <p v-else-if="!selectedPet" class="card">Nenhum pet cadastrado pela clínica ainda.</p>

      <template v-else>
        <section v-if="dashboard.notifications.length" class="dashboard__alerts">
          <h2 class="dashboard__alerts-title">🔔 Lembretes</h2>
          <ul class="dashboard__alerts-list">
            <li
              v-for="notification in dashboard.notifications"
              :key="notification.id"
              class="dashboard__alert"
            >
              {{ notification.message }}
            </li>
          </ul>
        </section>

        <nav class="dashboard__pets" aria-label="Selecionar pet">
          <button
            v-for="pet in dashboard.pets"
            :key="pet.id"
            type="button"
            class="dashboard__pet"
            :class="{ 'dashboard__pet--active': pet.id === selectedPetId }"
            :aria-pressed="pet.id === selectedPetId"
            @click="selectedPetId = pet.id"
          >
            <strong>{{ pet.name }}</strong>
            <span>{{ pet.summary }}</span>
          </button>
        </nav>

        <section class="card">
          <h2>{{ selectedPet.name }}</h2>
          <p class="dashboard__birth">
            Nascimento: {{ formatDate(selectedPet.birthDate) }} • 🔒 Somente leitura
          </p>

          <div class="dashboard__tabs">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              type="button"
              class="dashboard__tab"
              :class="{ 'dashboard__tab--active': activeTab === tab.id }"
              :aria-pressed="activeTab === tab.id"
              @click="activeTab = tab.id"
            >
              {{ tab.label }}
            </button>
          </div>

          <PetTimeline v-if="activeTab === 'timeline'" :entries="selectedPet.timeline" />
          <WeightChart
            v-else-if="activeTab === 'weight'"
            :key="selectedPet.id"
            :records="selectedPet.weights"
          />
          <CarePlanList v-else :items="selectedPet.carePlan" />
        </section>
      </template>
    </main>
  </div>
</template>

<style scoped>
.dashboard__container {
  width: min(100%, 56rem);
  margin: 0 auto;
  padding: 0 var(--space-4);
}

.dashboard__header {
  padding: var(--space-6) 0;
  border-bottom: 4px solid var(--color-yellow-500);
  background: var(--gradient-brand);
  color: var(--color-surface);
}

.dashboard__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.dashboard__brand {
  color: var(--color-yellow-300);
  font-size: var(--font-size-sm);
  font-weight: 800;
}

.dashboard__greeting {
  font-size: var(--font-size-xl);
}

.dashboard__exit {
  color: var(--color-surface);
  font-weight: 800;
}

.dashboard__content {
  display: grid;
  gap: var(--space-4);
  padding-top: var(--space-6);
  padding-bottom: var(--space-8);
}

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

.dashboard__birth {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.dashboard__tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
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
  .dashboard__pets {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
