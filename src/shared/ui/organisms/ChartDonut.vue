<script setup lang="ts">
import { Doughnut } from 'vue-chartjs';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import { computed } from 'vue';
import { useChartTheme } from '@/shared/composables/useChartTheme';

ChartJS.register(ArcElement, Tooltip, Legend);

interface Slice {
  label: string;
  value: number;
  /** Optional explicit color; falls back to the theme palette. */
  color?: string;
}

const props = defineProps<{
  slices: Slice[];
  centerLabel?: string;
  centerValue?: string;
  cutout?: string;
}>();

const theme = useChartTheme();

const colors = computed(() =>
  props.slices.map((s, i) => s.color ?? theme.value.palette[i % theme.value.palette.length]),
);

const data = computed<ChartData<'doughnut'>>(() => ({
  labels: props.slices.map((s) => s.label),
  datasets: [
    {
      data: props.slices.map((s) => s.value),
      backgroundColor: colors.value,
      borderColor: theme.value.surface,
      borderWidth: 2,
      spacing: 2,
      hoverOffset: 6,
    },
  ],
}));

const options = computed<ChartOptions<'doughnut'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: props.cutout ?? '72%',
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
}));
</script>

<template>
  <div class="relative w-full aspect-square max-w-xs mx-auto">
    <Doughnut :data="data" :options="options" />
    <div
      v-if="centerLabel || centerValue"
      class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
    >
      <p v-if="centerValue" class="font-display text-2xl text-fg">{{ centerValue }}</p>
      <p v-if="centerLabel" class="text-xs text-fg-muted mt-1">{{ centerLabel }}</p>
    </div>
  </div>
</template>
