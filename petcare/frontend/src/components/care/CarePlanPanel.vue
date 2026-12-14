<script setup lang="ts">
import StatusChip from '@/components/ui/StatusChip.vue';
import { PRODUCT_TYPE_LABELS, formatDate } from '@/services/format';
import type { CarePlan } from '@/types/api';

defineProps<{ plan: CarePlan }>();
</script>

<template>
  <div class="care-plan">
    <p class="care-plan__notice">ℹ️ {{ plan.notice }}</p>

    <section>
      <h3 class="care-plan__heading">Vacinas e cuidados</h3>
      <p v-if="plan.items.length === 0">
        📋 A clínica ainda não cadastrou protocolos para esta espécie.
      </p>
      <ul v-else class="care-plan__list">
        <li v-for="item in plan.items" :key="item.productId" class="care-plan__item">
          <div>
            <h4 class="care-plan__name">
              {{ item.productName }}
              <span v-if="item.isCore" class="care-plan__tag">essencial</span>
            </h4>
            <p class="care-plan__detail">
              {{ PRODUCT_TYPE_LABELS[item.productType] }}
              <template v-if="item.lastAppliedOn">
                • última: {{ formatDate(item.lastAppliedOn) }} (aplicação {{ item.doseNumber }})
              </template>
              <template v-if="item.dueOn"> • próxima: {{ formatDate(item.dueOn) }}</template>
            </p>
            <p v-if="item.notes" class="care-plan__detail">{{ item.notes }}</p>
            <p class="care-plan__source">Fonte: {{ item.sourceReference }}</p>
          </div>
          <StatusChip :status="item.status" />
        </li>
      </ul>
    </section>

    <section>
      <h3 class="care-plan__heading">
        Alimentação<template v-if="plan.lifeStage"> • fase: {{ plan.lifeStage.name }}</template>
      </h3>
      <p v-if="!plan.lifeStage">
        🍽️ Sem estágio de vida cadastrado para a idade do pet, por isso não há recomendação de
        ração.
      </p>
      <p v-else-if="plan.foods.length === 0">
        🍽️ Nenhum tipo de ração cadastrado para este perfil.
      </p>
      <ul v-else class="care-plan__list">
        <li v-for="food in plan.foods" :key="food.id" class="care-plan__item">
          <div>
            <h4 class="care-plan__name">{{ food.name }}</h4>
            <p v-if="food.description" class="care-plan__detail">{{ food.description }}</p>
            <p v-if="food.feedingNotes" class="care-plan__detail">{{ food.feedingNotes }}</p>
            <p class="care-plan__source">Fonte: {{ food.sourceReference }}</p>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.care-plan {
  display: grid;
  gap: var(--space-4);
}

.care-plan__notice {
  padding: var(--space-3);
  border: 2px solid var(--color-yellow-500);
  border-radius: var(--radius-sm);
  background: var(--color-yellow-100);
  font-size: var(--font-size-sm);
  font-weight: 700;
}

.care-plan__heading {
  margin-bottom: var(--space-2);
  font-size: var(--font-size-md);
}

.care-plan__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.care-plan__item {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border);
}

.care-plan__name {
  margin: 0;
  font-size: var(--font-size-md);
}

.care-plan__tag {
  margin-left: var(--space-1);
  padding: 0 var(--space-2);
  border-radius: var(--radius-pill);
  background: var(--color-purple-100);
  color: var(--color-purple-700);
  font-size: var(--font-size-sm);
}

.care-plan__detail,
.care-plan__source {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.care-plan__source {
  font-style: italic;
}
</style>
