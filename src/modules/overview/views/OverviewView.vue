<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import AppCard from '@/shared/ui/atoms/AppCard.vue';
import AppAvatar from '@/shared/ui/atoms/AppAvatar.vue';
import AppSpinner from '@/shared/ui/atoms/AppSpinner.vue';
import StatTile from '@/shared/ui/molecules/StatTile.vue';
import SectionHeader from '@/shared/ui/molecules/SectionHeader.vue';
import EmptyState from '@/shared/ui/molecules/EmptyState.vue';
import ChartDonut from '@/shared/ui/organisms/ChartDonut.vue';
import { HttpOverviewService } from '../services/overview-service';
import { HttpBudgetsService } from '@/modules/budgets/services/budgets-service';
import { http } from '@/shared/lib/http';
import { formatMoney } from '@/shared/lib/money';
import { fmtRelative } from '@/shared/lib/date';
import type { Overview, Budget } from '@/shared/types/finance';

const overviewSvc = new HttpOverviewService(http);
const budgetsSvc = new HttpBudgetsService(http);

const data = ref<Overview | null>(null);
const budgets = ref<Budget[]>([]);
const loading = ref(true);

const slices = computed(() =>
  budgets.value
    .filter((b) => Number(b.spent) > 0)
    .map((b) => ({ label: b.categoryName, value: Number(b.spent), color: b.themeColor })),
);

const totalSpent = computed(() =>
  budgets.value.reduce((acc, b) => acc + Number(b.spent), 0),
);

onMounted(async () => {
  try {
    [data.value, budgets.value] = await Promise.all([overviewSvc.get(), budgetsSvc.list()]);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="flex flex-col gap-8">
    <header class="flex items-end justify-between">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl">Resumen</h1>
        <p class="text-sm text-fg-muted mt-1">Una foto de tus finanzas este mes.</p>
      </div>
    </header>

    <div v-if="loading" class="flex justify-center py-16 text-fg-muted"><AppSpinner /></div>

    <template v-else-if="data">
      <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatTile tone="accent" label="Balance actual" :value="formatMoney(data.balance)" />
        <StatTile tone="income" label="Ingresos (mes)" :value="formatMoney(data.income)" />
        <StatTile tone="expense" label="Gastos (mes)" :value="formatMoney(data.expenses)" />
      </section>

      <section class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <AppCard class="lg:col-span-1">
          <SectionHeader title="Gasto por categoría" />
          <div v-if="!slices.length" class="text-sm text-fg-muted text-center py-12">
            Sin gastos todavía.
          </div>
          <template v-else>
            <ChartDonut
              :slices="slices"
              center-label="Total gastado"
              :center-value="formatMoney(totalSpent)"
            />
            <ul class="mt-4 flex flex-col gap-2">
              <li
                v-for="s in slices"
                :key="s.label"
                class="flex items-center justify-between text-sm"
              >
                <span class="flex items-center gap-2 text-fg-muted">
                  <span class="size-2.5 rounded-pill" :style="{ background: s.color }" />
                  {{ s.label }}
                </span>
                <span class="text-fg">{{ formatMoney(s.value) }}</span>
              </li>
            </ul>
          </template>
        </AppCard>

        <AppCard :padded="false" class="lg:col-span-2">
          <div class="p-5 sm:p-6 pb-2">
            <SectionHeader
              title="Transacciones recientes"
              action="Ver todas"
              to="/transactions"
            />
          </div>
          <EmptyState
            v-if="!data.recentTransactions.length"
            title="Aún no hay transacciones"
            description="Cuando agregues tu primera transacción aparecerá aquí."
          />
          <ul v-else class="divide-y divide-border">
            <li
              v-for="tx in data.recentTransactions"
              :key="tx.id"
              class="flex items-center gap-3 px-5 py-3"
            >
              <AppAvatar :name="tx.counterparty" :url="tx.avatarUrl" />
              <div class="min-w-0 flex-1">
                <p class="text-sm text-fg truncate">{{ tx.counterparty }}</p>
                <p class="text-xs text-fg-subtle">{{ tx.categoryName }} · {{ fmtRelative(tx.date) }}</p>
              </div>
              <p
                class="font-medium text-sm sm:text-base"
                :class="Number(tx.amount) < 0 ? 'text-expense' : 'text-income'"
              >
                {{ formatMoney(tx.amount, { signed: true }) }}
              </p>
            </li>
          </ul>
        </AppCard>
      </section>
    </template>
  </div>
</template>
