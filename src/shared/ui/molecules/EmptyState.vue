<script setup lang="ts">
defineProps<{ title: string; description?: string }>();
</script>

<template>
  <div class="flex flex-col items-center justify-center text-center py-12 px-4 gap-2">
    <div class="size-12 rounded-pill bg-surface-raised flex items-center justify-center text-fg-muted">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M12 8v4m0 4h.01M12 2a10 10 0 100 20 10 10 0 000-20z" stroke-linecap="round" />
      </svg>
    </div>
    <p class="font-medium text-fg">{{ title }}</p>
    <p v-if="description" class="text-sm text-fg-muted max-w-sm">{{ description }}</p>
    <slot />
  </div>
</template>
