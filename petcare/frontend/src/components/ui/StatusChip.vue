<script setup lang="ts">
import type { CareStatus } from '@/types/pet';

defineProps<{ status: CareStatus }>();

const labels: Record<CareStatus, { icon: string; text: string }> = {
  not_yet_eligible: { icon: '⏳', text: 'Ainda não elegível' },
  pending: { icon: '📋', text: 'Pendente' },
  up_to_date: { icon: '✅', text: 'Em dia' },
  due_soon: { icon: '🔔', text: 'Vence em breve' },
  due_today: { icon: '📅', text: 'Vence hoje' },
  overdue: { icon: '⚠️', text: 'Atrasado' },
};
</script>

<template>
  <span class="status-chip" :class="`status-chip--${status.replaceAll('_', '-')}`">
    <span aria-hidden="true">{{ labels[status].icon }}</span>
    {{ labels[status].text }}
  </span>
</template>

<style scoped>
.status-chip {
  display: inline-flex;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  font-size: var(--font-size-sm);
  font-weight: 800;
  white-space: nowrap;
}

.status-chip--not-yet-eligible {
  background: var(--status-not-yet-eligible-bg);
  color: var(--status-not-yet-eligible-text);
}

.status-chip--pending {
  background: var(--status-pending-bg);
  color: var(--status-pending-text);
}

.status-chip--up-to-date {
  background: var(--status-up-to-date-bg);
  color: var(--status-up-to-date-text);
}

.status-chip--due-soon {
  background: var(--status-due-soon-bg);
  color: var(--status-due-soon-text);
}

.status-chip--due-today {
  background: var(--status-due-today-bg);
  color: var(--status-due-today-text);
}

.status-chip--overdue {
  background: var(--status-overdue-bg);
  color: var(--status-overdue-text);
}
</style>
