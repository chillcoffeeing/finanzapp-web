<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string;
    size?: 'sm' | 'md';
    tone?: 'neutral' | 'danger';
  }>(),
  { size: 'md', tone: 'neutral' },
);
</script>

<template>
  <button
    type="button"
    :aria-label="label"
    :title="label"
    :class="[
      'inline-flex items-center justify-center rounded-control transition-colors',
      size === 'sm' ? 'size-8' : 'size-9',
      tone === 'danger'
        ? 'text-fg-muted hover:text-danger hover:bg-danger/10'
        : 'text-fg-muted hover:text-fg hover:bg-surface-raised',
    ]"
  >
    <slot />
  </button>
</template>
