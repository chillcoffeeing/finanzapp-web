<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ name: string; slug?: string | null }>();

/**
 * Deterministic color per category slug — maps to one of the 8 theme
 * palette slots via CSS vars, so it swaps automatically with the theme.
 */
const hueIndex = computed(() => {
  const key = (props.slug ?? props.name).toLowerCase();
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return h % 5; // 5 palette slots we'll use
});

const tones = [
  { text: 'var(--s-accent)',  bg: 'var(--s-accent)' },
  { text: 'var(--s-info)',    bg: 'var(--s-info)' },
  { text: 'var(--s-income)',  bg: 'var(--s-income)' },
  { text: 'var(--s-warning)', bg: 'var(--s-warning)' },
  { text: 'var(--s-expense)', bg: 'var(--s-expense)' },
];

const tone = computed(() => tones[hueIndex.value]!);
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 h-6 px-2 text-xs font-medium rounded-pill border whitespace-nowrap"
    :style="{
      color: tone.text,
      borderColor: `color-mix(in oklab, ${tone.bg} 35%, transparent)`,
      backgroundColor: `color-mix(in oklab, ${tone.bg} 12%, transparent)`,
    }"
  >
    <span
      class="size-1.5 rounded-pill"
      :style="{ background: tone.bg }"
    />
    {{ name }}
  </span>
</template>
