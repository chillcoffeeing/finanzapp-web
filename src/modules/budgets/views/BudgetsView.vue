<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { PhPlus, PhPencilSimple, PhTrash } from '@phosphor-icons/vue';
import AppCard from '@/shared/ui/atoms/AppCard.vue';
import AppProgress from '@/shared/ui/atoms/AppProgress.vue';
import AppSpinner from '@/shared/ui/atoms/AppSpinner.vue';
import AppButton from '@/shared/ui/atoms/AppButton.vue';
import AppIconButton from '@/shared/ui/atoms/AppIconButton.vue';
import EmptyState from '@/shared/ui/molecules/EmptyState.vue';
import SectionHeader from '@/shared/ui/molecules/SectionHeader.vue';
import StatTile from '@/shared/ui/molecules/StatTile.vue';
import ChartDonut from '@/shared/ui/organisms/ChartDonut.vue';
import BudgetFormModal from '../components/BudgetFormModal.vue';
import { HttpBudgetsService } from '../services/budgets-service';
import { HttpTransactionsService } from '@/modules/transactions/services/transactions-service';
import { http } from '@/shared/lib/http';
import { formatMoney } from '@/shared/lib/money';
import type { Budget, Category } from '@/shared/types/finance';

const service = new HttpBudgetsService(http);
const txService = new HttpTransactionsService(http);

const budgets = ref<Budget[]>([]);
const categories = ref<Category[]>([]);
const loading = ref(true);
const showModal = ref(false);
const editing = ref<Budget | null>(null);

const totals = computed(() => {
  let max = 0, spent = 0;
  for (const b of budgets.value) {
    max += Number(b.maximum);
    spent += Number(b.spent);
  }
  return { max, spent, remaining: Math.max(0, max - spent) };
});

const slices = computed(() =>
  budgets.value
    .filter((b) => Number(b.spent) > 0)
    .map((b) => ({ label: b.categoryName, value: Number(b.spent), color: b.themeColor })),
);

const fetch = async () => {
  [budgets.value, categories.value] = await Promise.all([service.list(), txService.listCategories()]);
};

onMounted(async () => {
  try {
    await fetch();
  } finally {
    loading.value = false;
  }
});

const openNew = () => { editing.value = null; showModal.value = true; };
const openEdit = (b: Budget) => { editing.value = b; showModal.value = true; };

const handleDelete = async (b: Budget) => {
  if (!confirm(`¿Eliminar el presupuesto de ${b.categoryName}?`)) return;
  await service.delete(b.id);
  await fetch();
};

// Categories without a budget yet (for the new-budget flow)
const availableCategories = computed(() =>
  categories.value.filter((c) => !budgets.value.some((b) => b.categoryId === c.id)),
);
</script>

<template>
  <div class="flex flex-col gap-8">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl">Presupuestos</h1>
        <p class="text-sm text-fg-muted mt-1">Límites de gasto por categoría este mes.</p>
      </div>
      <AppButton :disabled="!availableCategories.length" @click="openNew">
        <PhPlus :size="16" weight="bold" />
        Nuevo presupuesto
      </AppButton>
    </header>

    <div v-if="loading" class="flex justify-center py-16 text-fg-muted"><AppSpinner /></div>

    <template v-else>
      <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatTile label="Presupuesto total" :value="formatMoney(totals.max)" />
        <StatTile tone="expense" label="Gastado" :value="formatMoney(totals.spent)" />
        <StatTile tone="income" label="Disponible" :value="formatMoney(totals.remaining)" />
      </section>

      <section class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <AppCard>
          <SectionHeader title="Distribución" />
          <div v-if="!slices.length" class="text-sm text-fg-muted text-center py-12">
            Sin gastos que mostrar.
          </div>
          <ChartDonut
            v-else
            :slices="slices"
            center-label="Total gastado"
            :center-value="formatMoney(totals.spent)"
          />
        </AppCard>

        <div class="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <EmptyState
            v-if="!budgets.length"
            class="col-span-full"
            title="Aún no hay presupuestos"
            description="Crea uno para controlar tu gasto por categoría."
          >
            <AppButton class="mt-4" @click="openNew">
              <PhPlus :size="16" weight="bold" /> Crear mi primer presupuesto
            </AppButton>
          </EmptyState>
          <AppCard v-for="b in budgets" :key="b.id">
            <div class="flex items-start justify-between mb-3 gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span class="size-3 rounded-pill shrink-0" :style="{ background: b.themeColor }" />
                <p class="font-medium truncate">{{ b.categoryName }}</p>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <AppIconButton label="Editar" size="sm" @click="openEdit(b)">
                  <PhPencilSimple :size="14" />
                </AppIconButton>
                <AppIconButton label="Eliminar" size="sm" tone="danger" @click="handleDelete(b)">
                  <PhTrash :size="14" />
                </AppIconButton>
              </div>
            </div>
            <p class="text-sm text-fg-muted">
              {{ formatMoney(b.spent) }}
              <span class="text-fg-subtle">/ {{ formatMoney(b.maximum) }}</span>
            </p>
            <AppProgress
              class="mt-2"
              :value="Number(b.spent)"
              :max="Number(b.maximum)"
              :color="b.themeColor"
              :over="Number(b.spent) > Number(b.maximum)"
            />
            <p class="mt-2 text-xs text-fg-subtle">
              {{ formatMoney(b.remaining) }} disponible
            </p>
          </AppCard>
        </div>
      </section>
    </template>

    <BudgetFormModal
      v-model="showModal"
      :categories="editing ? categories : availableCategories"
      :editing="editing"
      @saved="fetch"
    />
  </div>
</template>
