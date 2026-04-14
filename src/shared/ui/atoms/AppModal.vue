<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue';
import { PhX } from '@phosphor-icons/vue';

const props = defineProps<{
  modelValue: boolean;
  title: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
}>();
const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>();

const close = () => emit('update:modelValue', false);

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.modelValue) close();
};

onMounted(() => window.addEventListener('keydown', onKey));
onUnmounted(() => window.removeEventListener('keydown', onKey));

watch(
  () => props.modelValue,
  (v) => {
    document.body.style.overflow = v ? 'hidden' : '';
  },
);
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      >
        <div
          class="absolute inset-0 bg-[color:var(--s-overlay)] backdrop-blur-sm"
          @click="close"
        />
        <div
          :class="[
            'relative w-full bg-surface border border-border rounded-t-card sm:rounded-card shadow-popover',
            'max-h-[90dvh] overflow-y-auto glass-card',
            size === 'lg' ? 'sm:max-w-2xl' : size === 'sm' ? 'sm:max-w-sm' : 'sm:max-w-md',
          ]"
          role="dialog"
          aria-modal="true"
        >
          <header class="flex items-start justify-between p-5 sm:p-6 border-b border-border">
            <div class="min-w-0">
              <h2 class="font-display text-lg text-fg">{{ title }}</h2>
              <p v-if="description" class="text-sm text-fg-muted mt-1">{{ description }}</p>
            </div>
            <button
              type="button"
              class="size-8 -mr-1 -mt-1 rounded-control text-fg-muted hover:text-fg hover:bg-surface-raised flex items-center justify-center shrink-0"
              @click="close"
              aria-label="Cerrar"
            >
              <PhX :size="18" />
            </button>
          </header>
          <div class="p-5 sm:p-6">
            <slot />
          </div>
          <footer
            v-if="$slots.footer"
            class="flex items-center justify-end gap-2 p-5 sm:p-6 border-t border-border"
          >
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.18s ease;
}
.modal-enter-active > div:last-child,
.modal-leave-active > div:last-child {
  transition: transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from > div:last-child,
.modal-leave-to > div:last-child {
  transform: translateY(24px);
}
</style>
