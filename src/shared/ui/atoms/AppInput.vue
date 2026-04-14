<script setup lang="ts">
defineProps<{
  modelValue: string | number;
  type?: string;
  placeholder?: string;
  id?: string;
  autocomplete?: string;
  invalid?: boolean;
  disabled?: boolean;
}>();
defineEmits<{ (e: 'update:modelValue', v: string): void }>();
</script>

<template>
  <input
    :id="id"
    :type="type ?? 'text'"
    :value="modelValue"
    :placeholder="placeholder"
    :autocomplete="autocomplete"
    :disabled="disabled"
    :aria-invalid="invalid || undefined"
    :class="[
      'h-10 w-full rounded-control bg-surface-sunken text-fg placeholder:text-fg-subtle',
      'border px-3 text-sm outline-none transition-colors',
      invalid ? 'border-danger' : 'border-border hover:border-border-strong focus:border-accent',
      'disabled:opacity-60',
    ]"
    @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
  />
</template>
