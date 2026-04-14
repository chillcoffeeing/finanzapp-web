<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 20 });
</script>

<template>
  <span
    class="inline-block rounded-pill border-2 border-current border-r-transparent animate-spin"
    :style="{ width: size + 'px', height: size + 'px' }"
    aria-label="loading"
  />
</template>
