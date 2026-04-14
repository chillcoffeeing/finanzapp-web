<script setup lang="ts">
import { Bar } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import { computed } from 'vue';
import { useChartTheme } from '@/shared/composables/useChartTheme';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface Bar {
  label: string;
  value: number;
  /** Optional explicit color; falls back to the theme palette. */
  color?: string;
}

const props = defineProps<{ bars: Bar[]; height?: number }>();

const theme = useChartTheme();

const colors = computed(() =>
  props.bars.map(
    (b, i) => b.color ?? theme.value.palette[i % theme.value.palette.length],
  ),
);

const data = computed<ChartData<'bar'>>(() => ({
  labels: props.bars.map((b) => b.label),
  datasets: [
    {
      data: props.bars.map((b) => b.value),
      backgroundColor: colors.value,
      borderRadius: 8,
      borderSkipped: false,
      maxBarThickness: 48,
    },
  ],
}));

const options = computed<ChartOptions<'bar'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: theme.value.surfaceRaised,
      titleColor: theme.value.fg,
      bodyColor: theme.value.fgMuted,
      borderColor: theme.value.borderStrong,
      borderWidth: 1,
      padding: 10,
      cornerRadius: 8,
      titleFont: { weight: 600 },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      border: { color: theme.value.border },
      ticks: { color: theme.value.fgMuted, font: { size: 11 } },
    },
    y: {
      beginAtZero: true,
      grid: { color: theme.value.border },
      border: { color: theme.value.border },
      ticks: { color: theme.value.fgMuted, font: { size: 11 } },
    },
  },
}));
</script>

<template>
  <div class="w-full" :style="{ height: (height ?? 260) + 'px' }">
    <Bar :data="data" :options="options" />
  </div>
</template>
