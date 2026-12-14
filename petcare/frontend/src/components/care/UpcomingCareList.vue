<script setup lang="ts">
import StatusChip from '@/components/ui/StatusChip.vue';
import { PRODUCT_TYPE_LABELS, formatDate } from '@/services/format';
import type { UpcomingCareItem } from '@/types/api';

defineProps<{ items: UpcomingCareItem[] }>();
</script>

<template>
  <div class="upcoming-care">
    <p class="upcoming-care__notice">
      ℹ️ Conteúdo informativo. Não substitui a avaliação do médico-veterinário.
    </p>
    <p v-if="items.length === 0">Nenhum cuidado com próxima data registrada.</p>
    <ul v-else class="upcoming-care__list">
      <li v-for="item in items" :key="item.careRecordId" class="upcoming-care__item">
        <div>
          <h3 class="upcoming-care__name">{{ item.productName }}</h3>
          <p class="upcoming-care__date">
            {{ PRODUCT_TYPE_LABELS[item.productType] }} • dose {{ item.doseNumber }} em
            {{ formatDate(item.lastAppliedOn) }} • próxima: {{ formatDate(item.dueOn) }}
          </p>
        </div>
        <StatusChip :status="item.status" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.upcoming-care {
  display: grid;
  gap: var(--space-3);
}

.upcoming-care__notice {
  padding: var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--color-purple-100);
  font-size: var(--font-size-sm);
}

.upcoming-care__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.upcoming-care__item {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border);
}

.upcoming-care__name {
  font-size: var(--font-size-md);
}

.upcoming-care__date {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
