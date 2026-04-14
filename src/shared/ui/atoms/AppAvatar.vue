<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ name: string; url?: string | null; size?: number }>();
const dim = computed(() => `${props.size ?? 40}px`);
const initials = computed(() =>
  props.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join(''),
);
</script>

<template>
  <div
    class="inline-flex items-center justify-center rounded-pill bg-surface-raised text-fg-muted font-medium text-sm select-none overflow-hidden"
    :style="{ width: dim, height: dim }"
    :title="name"
  >
    <img v-if="url" :src="url" :alt="name" class="w-full h-full object-cover" />
    <span v-else>{{ initials }}</span>
  </div>
</template>
