<script setup lang="ts">
import {
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { computed } from 'vue';
import { Line } from 'vue-chartjs';
import { formatDate, formatWeight } from '@/services/format';
import type { WeightRecord } from '@/types/pet';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip);

const props = defineProps<{ records: WeightRecord[] }>();

// Canvas cannot read CSS variables directly
const readToken = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const chartData = computed(() => ({
  labels: props.records.map((record) => formatDate(record.date)),
  datasets: [
    {
      label: 'Peso (kg)',
      data: props.records.map((record) => record.weightKg),
      borderColor: readToken('--color-purple-500'),
      pointBackgroundColor: readToken('--color-yellow-500'),
      pointRadius: 6,
      tension: 0.3,
    },
  ],
}));
</script>

<template>
  <p v-if="records.length === 0">Nenhuma pesagem registrada ainda.</p>
  <figure v-else class="weight-chart">
    <div class="weight-chart__canvas">
      <Line :data="chartData" :options="{ maintainAspectRatio: false }" />
    </div>
    <figcaption>Peso atual: {{ formatWeight(records[records.length - 1]!.weightKg) }}</figcaption>
  </figure>
</template>

<style scoped>
.weight-chart {
  margin: 0;
}

.weight-chart__canvas {
  height: 16rem;
}
</style>
