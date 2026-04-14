<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{ value: number; max: number; color?: string; over?: boolean }>(),
  { color: 'var(--color-pot-progress)' },
);

const pct = computed(() =>
  Math.max(0, Math.min(100, (props.value / Math.max(1, props.max)) * 100)),
);
</script>

<template>
  <div class="h-2 w-full rounded-pill bg-surface-sunken overflow-hidden">
    <div
      class="h-full rounded-pill transition-[width] duration-300"
      :style="{
        width: pct + '%',
        background: over ? 'var(--color-budget-over)' : color,
      }"
    />
  </div>
</template>
