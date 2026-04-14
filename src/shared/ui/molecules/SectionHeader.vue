<script setup lang="ts">
defineProps<{ title: string; action?: string; to?: string }>();
</script>

<template>
  <div class="flex items-center justify-between mb-4">
    <h2 class="font-display text-lg sm:text-xl text-fg">{{ title }}</h2>
    <router-link
      v-if="action && to"
      :to="to"
      class="text-sm text-fg-muted hover:text-fg inline-flex items-center gap-1"
    >
      {{ action }}
      <span aria-hidden="true">&rarr;</span>
    </router-link>
  </div>
</template>
