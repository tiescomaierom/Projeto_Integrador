<script setup lang="ts">
import StatusChip from '@/components/ui/StatusChip.vue';
import { formatDate } from '@/services/format';
import type { CarePlanItem } from '@/types/pet';

defineProps<{ items: CarePlanItem[] }>();
</script>

<template>
  <div class="care-plan">
    <p class="care-plan__notice">
      ℹ️ Conteúdo informativo. Não substitui a avaliação do médico-veterinário.
    </p>
    <p v-if="items.length === 0">Nenhum cuidado previsto.</p>
    <ul v-else class="care-plan__list">
      <li v-for="item in items" :key="item.id" class="care-plan__item">
        <div>
          <h3 class="care-plan__name">{{ item.name }}</h3>
          <p class="care-plan__date">
            {{ item.dueOn ? `Próxima data: ${formatDate(item.dueOn)}` : 'Sem data definida' }}
          </p>
        </div>
        <StatusChip :status="item.status" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.care-plan {
  display: grid;
  gap: var(--space-3);
}

.care-plan__notice {
  padding: var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--color-purple-100);
  font-size: var(--font-size-sm);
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
  font-size: var(--font-size-md);
}

.care-plan__date {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
