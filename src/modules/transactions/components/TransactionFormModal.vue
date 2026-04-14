<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import { PhPlusCircle, PhMinusCircle, PhCheck } from '@phosphor-icons/vue';
import AppModal from '@/shared/ui/atoms/AppModal.vue';
import AppButton from '@/shared/ui/atoms/AppButton.vue';
import AppInput from '@/shared/ui/atoms/AppInput.vue';
import AppSelect from '@/shared/ui/atoms/AppSelect.vue';
import FormField from '@/shared/ui/molecules/FormField.vue';
import type { Category } from '@/shared/types/finance';
import { HttpTransactionsService } from '../services/transactions-service';
import { http } from '@/shared/lib/http';

const props = defineProps<{ modelValue: boolean; categories: Category[] }>();
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'created'): void;
}>();

const service = new HttpTransactionsService(http);

type Kind = 'expense' | 'income';
const initial = () => ({
  kind: 'expense' as Kind,
  counterparty: '',
  description: '',
  amount: '',
  categoryId: '',
  date: new Date().toISOString().slice(0, 10),
});

const form = reactive(initial());
const err = ref<string | null>(null);
const loading = ref(false);

watch(
  () => props.modelValue,
  (v) => {
    if (v) {
      Object.assign(form, initial());
      if (!form.categoryId && props.categories[0]) form.categoryId = props.categories[0].id;
      err.value = null;
    }
  },
);

const submit = async () => {
  err.value = null;
  if (!/^\d+(\.\d{1,2})?$/.test(form.amount)) {
    err.value = 'Monto inválido. Usa formato 0.00';
    return;
  }
  if (!form.categoryId) {
    err.value = 'Selecciona una categoría';
    return;
  }
  loading.value = true;
  try {
    const signed = form.kind === 'expense' ? '-' + form.amount : form.amount;
    await service.create({
      categoryId: form.categoryId,
      counterparty: form.counterparty.trim(),
      description: form.description.trim() || form.counterparty.trim(),
      amount: signed,
      date: new Date(form.date).toISOString(),
    });
    emit('created');
    emit('update:modelValue', false);
  } catch (e: unknown) {
    const ax = e as { response?: { data?: { error?: { message?: string } } } };
    err.value = ax.response?.data?.error?.message ?? 'Error al crear';
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <AppModal
    :model-value="modelValue"
    title="Nueva transacción"
    description="Registra un ingreso o un gasto."
    size="md"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <form class="flex flex-col gap-4" @submit.prevent="submit">
      <div class="grid grid-cols-2 gap-2 p-1 bg-surface-sunken rounded-control border border-border">
        <button
          type="button"
          :class="[
            'flex items-center justify-center gap-2 h-9 rounded-control text-sm font-medium transition-colors',
            form.kind === 'expense'
              ? 'bg-expense/15 text-expense'
              : 'text-fg-muted hover:text-fg',
          ]"
          @click="form.kind = 'expense'"
        >
          <PhMinusCircle :size="16" /> Gasto
        </button>
        <button
          type="button"
          :class="[
            'flex items-center justify-center gap-2 h-9 rounded-control text-sm font-medium transition-colors',
            form.kind === 'income'
              ? 'bg-income/15 text-income'
              : 'text-fg-muted hover:text-fg',
          ]"
          @click="form.kind = 'income'"
        >
          <PhPlusCircle :size="16" /> Ingreso
        </button>
      </div>

      <FormField id="tx-counterparty" label="Origen / Destino">
        <AppInput id="tx-counterparty" v-model="form.counterparty" placeholder="Ej. Supermercado" />
      </FormField>

      <div class="grid grid-cols-2 gap-3">
        <FormField id="tx-amount" label="Monto">
          <AppInput id="tx-amount" v-model="form.amount" placeholder="0.00" />
        </FormField>
        <FormField id="tx-date" label="Fecha">
          <AppInput id="tx-date" v-model="form.date" type="date" />
        </FormField>
      </div>

      <FormField id="tx-cat" label="Categoría">
        <AppSelect
          id="tx-cat"
          v-model="form.categoryId"
          :options="categories.map(c => ({ value: c.id, label: c.name }))"
        />
      </FormField>

      <FormField id="tx-desc" label="Descripción (opcional)">
        <AppInput id="tx-desc" v-model="form.description" placeholder="Detalles" />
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
