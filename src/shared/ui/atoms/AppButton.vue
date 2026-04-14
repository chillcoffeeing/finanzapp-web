<script setup lang="ts">
import { computed } from 'vue';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const props = withDefaults(
  defineProps<{
    variant?: Variant;
    size?: Size;
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    loading?: boolean;
    block?: boolean;
  }>(),
  { variant: 'primary', size: 'md', type: 'button' },
);

const classes = computed(() => {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-control transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-accent';
  const sizes: Record<Size, string> = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-5 text-base',
  };
  const variants: Record<Variant, string> = {
    primary: 'bg-accent text-accent-fg hover:bg-accent-hover',
    secondary:
      'bg-surface-raised text-fg border border-border hover:border-border-strong',
    ghost: 'bg-transparent text-fg-muted hover:text-fg hover:bg-surface-raised',
    danger: 'bg-danger text-fg-inverted hover:opacity-90',
  };
  return [base, sizes[props.size], variants[props.variant], props.block ? 'w-full' : ''].join(' ');
});
</script>

<template>
  <button :type="type" :disabled="disabled || loading" :class="classes">
    <span v-if="loading" class="size-4 rounded-pill border-2 border-current border-r-transparent animate-spin" />
    <slot />
  </button>
</template>
