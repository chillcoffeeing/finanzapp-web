<script setup lang="ts">
defineProps<{ label: string; id: string; error?: string; hint?: string }>();
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-xs font-medium text-fg-muted uppercase tracking-wide">{{ label }}</label>
    <slot />
    <p v-if="error" class="text-xs text-danger">{{ error }}</p>
    <p v-else-if="hint" class="text-xs text-fg-subtle">{{ hint }}</p>
  </div>
</template>
