<script setup lang="ts">
withDefaults(defineProps<{ padded?: boolean; raised?: boolean }>(), {
  padded: true,
  raised: false,
});
</script>

<template>
  <section
    :class="[
      'rounded-card border border-border shadow-card glass-card',
      raised ? 'bg-surface-raised' : 'bg-surface',
      padded ? 'p-5 sm:p-6' : '',
    ]"
  >
    <slot />
  </section>
</template>
