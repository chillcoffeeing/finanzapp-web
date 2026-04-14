<script setup lang="ts">
type Tone = 'neutral' | 'income' | 'expense' | 'accent';
type Size = 'sm' | 'md';

withDefaults(
  defineProps<{ label: string; value: string; tone?: Tone; delta?: string; size?: Size }>(),
  { size: 'md' },
);
</script>

<template>
  <div
    :class="[
      'relative rounded-card border overflow-hidden group glass-card min-w-0',
      size === 'sm' ? 'p-4' : 'p-6',
      tone === 'income' ? 'bg-income/5 border-income/25 text-income' :
      tone === 'expense' ? 'bg-expense/5 border-expense/25 text-expense' :
      tone === 'accent' ? 'bg-accent/10 border-accent/30 text-accent' :
      'bg-surface-raised border-border',
    ]"
  >
    <div class="flex items-center justify-between gap-2">
      <p class="text-[10px] text-fg-muted uppercase tracking-[0.15em] font-medium truncate">
        {{ label }}
      </p>
      <span
        v-if="delta"
        class="text-[10px] font-mono text-fg-subtle tracking-wider shrink-0"
      >{{ delta }}</span>
    </div>
    <p
      :class="[
        'font-display leading-tight tracking-tight tabular-nums wrap-break-word',
        size === 'sm' ? 'mt-2 text-lg sm:text-xl' : 'mt-3 text-3xl sm:text-4xl',
        {
          'text-income': tone === 'income',
          'text-expense': tone === 'expense',
          'text-accent': tone === 'accent',
          'text-balance-fg': !tone || tone === 'neutral',
        },
      ]"
    >
      {{ value }}
    </p>
  </div>
</template>
