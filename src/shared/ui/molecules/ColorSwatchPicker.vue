<script setup lang="ts">
defineProps<{ modelValue: string; swatches: string[] }>();
defineEmits<{ (e: 'update:modelValue', v: string): void }>();
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-for="c in swatches"
      :key="c"
      type="button"
      :aria-label="`Color ${c}`"
      class="size-8 rounded-pill border-2 transition-transform hover:scale-110"
      :class="modelValue === c ? 'border-fg scale-110' : 'border-transparent'"
      :style="{ background: c }"
      @click="$emit('update:modelValue', c)"
    />
  </div>
</template>
