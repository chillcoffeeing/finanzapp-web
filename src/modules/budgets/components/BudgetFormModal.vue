<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import { PhCheck } from '@phosphor-icons/vue';
import AppModal from '@/shared/ui/atoms/AppModal.vue';
import AppButton from '@/shared/ui/atoms/AppButton.vue';
import AppInput from '@/shared/ui/atoms/AppInput.vue';
import AppSelect from '@/shared/ui/atoms/AppSelect.vue';
import FormField from '@/shared/ui/molecules/FormField.vue';
import ColorSwatchPicker from '@/shared/ui/molecules/ColorSwatchPicker.vue';
import type { Budget, Category } from '@/shared/types/finance';
import { HttpBudgetsService } from '../services/budgets-service';
import { http } from '@/shared/lib/http';
import { SWATCHES } from '@/shared/lib/swatches';

const props = defineProps<{
  modelValue: boolean;
  categories: Category[];
  editing?: Budget | null;
}>();
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'saved'): void;
}>();

const service = new HttpBudgetsService(http);

const initial = () => ({
  categoryId: '',
  maximum: '',
  themeColor: SWATCHES[0]!,
});
const form = reactive(initial());
const err = ref<string | null>(null);
const loading = ref(false);

watch(
  () => props.modelValue,
  (v) => {
    if (!v) return;
    if (props.editing) {
      form.categoryId = props.editing.categoryId;
      form.maximum = props.editing.maximum;
      form.themeColor = props.editing.themeColor;
    } else {
      Object.assign(form, initial());
      form.categoryId = props.categories[0]?.id ?? '';
    }
    err.value = null;
  },
);

const submit = async () => {
  err.value = null;
  if (!/^\d+(\.\d{1,2})?$/.test(form.maximum)) {
    err.value = 'Monto inválido. Usa formato 0.00';
    return;
  }
  loading.value = true;
  try {
    if (props.editing) {
      await service.update(props.editing.id, {
        maximum: form.maximum,
        themeColor: form.themeColor,
      });
    } else {
      await service.create(form);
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
    :title="editing ? 'Editar presupuesto' : 'Nuevo presupuesto'"
    description="Límite mensual por categoría."
    @update:model-value="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="submit">
      <FormField id="b-cat" label="Categoría">
        <AppSelect
          id="b-cat"
          v-model="form.categoryId"
          :options="categories.map(c => ({ value: c.id, label: c.name }))"
          :disabled="!!editing"
        />
      </FormField>

      <FormField id="b-max" label="Monto máximo mensual">
        <AppInput id="b-max" v-model="form.maximum" placeholder="0.00" />
      </FormField>

      <FormField id="b-color" label="Color">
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
