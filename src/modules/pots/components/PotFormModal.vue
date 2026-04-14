<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import { PhCheck } from '@phosphor-icons/vue';
import AppModal from '@/shared/ui/atoms/AppModal.vue';
import AppButton from '@/shared/ui/atoms/AppButton.vue';
import AppInput from '@/shared/ui/atoms/AppInput.vue';
import FormField from '@/shared/ui/molecules/FormField.vue';
import ColorSwatchPicker from '@/shared/ui/molecules/ColorSwatchPicker.vue';
import type { Pot } from '@/shared/types/finance';
import { HttpPotsService } from '../services/pots-service';
import { http } from '@/shared/lib/http';
import { SWATCHES } from '@/shared/lib/swatches';

const props = defineProps<{ modelValue: boolean; editing?: Pot | null }>();
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'saved'): void;
}>();

const service = new HttpPotsService(http);

const initial = () => ({ name: '', target: '', themeColor: SWATCHES[0]! });
const form = reactive(initial());
const err = ref<string | null>(null);
const loading = ref(false);

watch(
  () => props.modelValue,
  (v) => {
    if (!v) return;
    if (props.editing) {
      form.name = props.editing.name;
      form.target = props.editing.target;
      form.themeColor = props.editing.themeColor;
    } else {
      Object.assign(form, initial());
    }
    err.value = null;
  },
);

const submit = async () => {
  err.value = null;
  if (!form.name.trim()) {
    err.value = 'Ingresa un nombre para tu meta';
    return;
  }
  if (!/^\d+(\.\d{1,2})?$/.test(form.target)) {
    err.value = 'Monto objetivo inválido. Usa formato 0.00';
    return;
  }
  loading.value = true;
  try {
    if (props.editing) {
      await service.update(props.editing.id, {
        name: form.name.trim(),
        target: form.target,
        themeColor: form.themeColor,
      });
    } else {
      await service.create({
        name: form.name.trim(),
        target: form.target,
        themeColor: form.themeColor,
      });
    }
    emit('saved');
    emit('update:modelValue', false);
  } catch (e: unknown) {
    const ax = e as { response?: { data?: { error?: { message?: string } } } };
    err.value = ax.response?.data?.error?.message ?? 'Error al guardar';
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <AppModal
    :model-value="modelValue"
    :title="editing ? 'Editar meta' : 'Nueva meta de ahorro'"
    description="Define cuánto quieres ahorrar y para qué."
    @update:model-value="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="submit">
      <FormField id="p-name" label="Nombre">
        <AppInput id="p-name" v-model="form.name" placeholder="Ej. Vacaciones" />
      </FormField>

      <FormField id="p-target" label="Monto objetivo">
        <AppInput id="p-target" v-model="form.target" placeholder="0.00" />
      </FormField>

      <FormField id="p-color" label="Color">
        <ColorSwatchPicker v-model="form.themeColor" :swatches="SWATCHES" />
      </FormField>

      <p v-if="err" class="text-sm text-danger">{{ err }}</p>
    </form>

    <template #footer>
      <AppButton variant="ghost" @click="emit('update:modelValue', false)">Cancelar</AppButton>
      <AppButton :loading="loading" @click="submit">
        <PhCheck :size="16" weight="bold" /> Guardar
      </AppButton>
    </template>
  </AppModal>
</template>
