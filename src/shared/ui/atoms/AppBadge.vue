<script setup lang="ts">
type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent';
withDefaults(defineProps<{ tone?: Tone }>(), { tone: 'neutral' });
const map: Record<Tone, string> = {
  neutral: 'bg-surface-raised text-fg-muted border-border',
  success: 'bg-success/10 text-success border-success/30',
  warning: 'bg-warning/10 text-warning border-warning/30',
  danger: 'bg-danger/10 text-danger border-danger/30',
  info: 'bg-info/10 text-info border-info/30',
  accent: 'bg-accent/10 text-accent border-accent/30',
};
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1 h-6 px-2 text-xs font-medium rounded-pill border',
      map[tone],
    ]"
  >
    <slot />
  </span>
</template>
