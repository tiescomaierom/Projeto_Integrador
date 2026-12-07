<script setup lang="ts">
import { formatDate } from '@/services/format';
import type { TimelineEntry } from '@/types/pet';

defineProps<{ entries: TimelineEntry[] }>();
</script>

<template>
  <p v-if="entries.length === 0">Nenhum registro na linha do tempo ainda.</p>
  <ol v-else class="timeline">
    <li
      v-for="entry in entries"
      :key="entry.id"
      class="timeline__item"
      :class="`timeline__item--${entry.kind}`"
    >
      <p class="timeline__date">{{ formatDate(entry.date) }}</p>
      <h3 class="timeline__title">{{ entry.title }}</h3>
      <p>{{ entry.description }}</p>
    </li>
  </ol>
</template>

<style scoped>
.timeline {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.timeline__item {
  padding: var(--space-3) var(--space-4);
  border-left: 5px solid var(--color-purple-500);
  border-radius: var(--radius-sm);
  background: var(--color-purple-50);
}

.timeline__item--care {
  border-left-color: var(--color-yellow-500);
}

.timeline__date {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: 700;
}

.timeline__title {
  font-size: var(--font-size-md);
}
</style>
