<script setup lang="ts">
import { Line } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import { computed } from 'vue';
import { useChartTheme } from '@/shared/composables/useChartTheme';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

interface Series {
  label: string;
  values: number[];
  /** Optional explicit color; falls back to the theme palette. */
  color?: string;
  fill?: boolean;
}

const props = defineProps<{
  labels: (string | number)[];
  series: Series[];
  height?: number;
}>();

const theme = useChartTheme();

const softFill = (c: string): string =>
  `color-mix(in oklab, ${c} 22%, transparent)`;

const data = computed<ChartData<'line'>>(() => ({
  labels: props.labels.map(String),
  datasets: props.series.map((s, i) => {
    const color = s.color ?? theme.value.palette[i % theme.value.palette.length]!;
    return {
      label: s.label,
      data: s.values,
      borderColor: color,
      backgroundColor: s.fill ? softFill(color) : color,
      fill: !!s.fill,
      tension: 0.3,
      pointRadius: 0,
      pointHoverRadius: 4,
      pointHoverBackgroundColor: color,
      pointHoverBorderColor: theme.value.surface,
      pointHoverBorderWidth: 2,
      borderWidth: 2,
    };
  }),
}));

const options = computed<ChartOptions<'line'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: {
      display: props.series.length > 1,
      labels: {
        color: theme.value.fgMuted,
        boxWidth: 12,
        boxHeight: 12,
        useBorderRadius: true,
        borderRadius: 3,
        font: { size: 11 },
      },
      position: 'bottom',
    },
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
  <div class="w-full" :style="{ height: (height ?? 280) + 'px' }">
    <Line :data="data" :options="options" />
  </div>
</template>
