<script setup lang="ts">
import { ref } from 'vue';
import { getErrorMessage } from '@/services/api-client';
import { formatDate } from '@/services/format';
import { downloadAttachment, downloadVisitReport } from '@/services/petcare-api';
import type { TimelineAttachment, TimelineEntry } from '@/types/api';

defineProps<{ entries: TimelineEntry[] }>();

const KIND_ICONS: Record<TimelineEntry['kind'], string> = {
  care: '💉',
  weight: '⚖️',
  visit: '🩺',
};

const downloadingId = ref<number | null>(null);
const reportingVisitId = ref<number | null>(null);
const downloadError = ref('');

const handleDownload = async (attachment: TimelineAttachment) => {
  downloadError.value = '';
  downloadingId.value = attachment.id;
  try {
    await downloadAttachment(attachment);
  } catch (error) {
    downloadError.value = getErrorMessage(error, 'Não foi possível baixar a receita.');
  } finally {
    downloadingId.value = null;
  }
};

const handleReport = async (visitId: number) => {
  downloadError.value = '';
  reportingVisitId.value = visitId;
  try {
    await downloadVisitReport(visitId);
  } catch (error) {
    downloadError.value = getErrorMessage(error, 'Não foi possível gerar o PDF do atendimento.');
  } finally {
    reportingVisitId.value = null;
  }
};
</script>

<template>
  <p v-if="entries.length === 0">Nenhum registro na linha do tempo ainda.</p>
  <div v-else class="timeline">
    <p v-if="downloadError" class="notice notice--error" role="alert">⚠️ {{ downloadError }}</p>
    <ol class="timeline__list">
      <li
        v-for="entry in entries"
        :key="entry.id"
        class="timeline__item"
        :class="`timeline__item--${entry.kind}`"
      >
        <p class="timeline__date">{{ formatDate(entry.date) }}</p>
        <h3 class="timeline__title">
          <span aria-hidden="true">{{ KIND_ICONS[entry.kind] }}</span> {{ entry.title }}
        </h3>
        <p v-if="entry.description" class="timeline__description">{{ entry.description }}</p>
        <p v-if="entry.veterinarianName" class="timeline__vet">
          Veterinário(a): {{ entry.veterinarianName }}
        </p>
        <button
          v-if="entry.visitId"
          class="button button--secondary button--small timeline__attachment"
          type="button"
          :disabled="reportingVisitId === entry.visitId"
          @click="handleReport(entry.visitId)"
        >
          🧾 {{ reportingVisitId === entry.visitId ? 'Gerando…' : 'PDF do atendimento' }}
        </button>
        <button
          v-for="attachment in entry.attachments"
          :key="attachment.id"
          class="button button--secondary button--small timeline__attachment"
          type="button"
          :disabled="downloadingId === attachment.id"
          @click="handleDownload(attachment)"
        >
          📄 {{ downloadingId === attachment.id ? 'Baixando…' : 'Baixar receita (PDF)' }}
        </button>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.timeline {
  display: grid;
  gap: var(--space-3);
}

.timeline__list {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.timeline__item {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-3) var(--space-4);
  border-left: 5px solid var(--color-purple-500);
  border-radius: var(--radius-sm);
  background: var(--color-purple-50);
}

.timeline__item--care {
  border-left-color: var(--color-yellow-500);
}

.timeline__item--weight {
  border-left-color: var(--color-border);
}

.timeline__date,
.timeline__vet {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: 700;
}

.timeline__title {
  font-size: var(--font-size-md);
}

.timeline__description {
  white-space: pre-line;
}

.timeline__attachment {
  justify-self: start;
  margin-top: var(--space-1);
}
</style>
