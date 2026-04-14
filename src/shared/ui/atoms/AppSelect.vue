<script setup lang="ts">
defineProps<{
  modelValue: string;
  options: Array<{ value: string; label: string }>;
  id?: string;
  disabled?: boolean;
}>();
defineEmits<{ (e: 'update:modelValue', v: string): void }>();
</script>

<template>
  <select
    :id="id"
    :value="modelValue"
    :disabled="disabled"
    class="h-10 w-full rounded-control bg-surface-sunken text-fg border border-border hover:border-border-strong focus:border-accent px-3 text-sm outline-none"
    @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
  >
    <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
  </select>
</template>
