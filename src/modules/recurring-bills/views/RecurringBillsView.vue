<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  PhCheckCircle,
  PhClock,
  PhWarningCircle,
  PhXCircle,
  PhCalendarBlank,
} from '@phosphor-icons/vue';
import AppCard from '@/shared/ui/atoms/AppCard.vue';
import AppAvatar from '@/shared/ui/atoms/AppAvatar.vue';
import AppBadge from '@/shared/ui/atoms/AppBadge.vue';
import AppSpinner from '@/shared/ui/atoms/AppSpinner.vue';
import StatTile from '@/shared/ui/molecules/StatTile.vue';
import SectionHeader from '@/shared/ui/molecules/SectionHeader.vue';
import EmptyState from '@/shared/ui/molecules/EmptyState.vue';
import CategoryTag from '@/shared/ui/molecules/CategoryTag.vue';
import ChartBar from '@/shared/ui/organisms/ChartBar.vue';
import { HttpRecurringService, type Summary } from '../services/recurring-service';
import { http } from '@/shared/lib/http';
import { formatMoney } from '@/shared/lib/money';
import { fmtDate } from '@/shared/lib/date';
import type { BillStatus, RecurringBill } from '@/shared/types/finance';

const service = new HttpRecurringService(http);
const items = ref<RecurringBill[]>([]);
const summary = ref<Summary | null>(null);
const loading = ref(true);

const tone: Record<BillStatus, 'success' | 'info' | 'warning' | 'danger'> = {
  paid: 'success',
  upcoming: 'info',
  'due-soon': 'warning',
  overdue: 'danger',
};

const statusLabel: Record<BillStatus, string> = {
  paid: 'Pagado',
  upcoming: 'Próximo',
  'due-soon': 'Por vencer',
  overdue: 'Vencido',
};

const statusIcon: Record<BillStatus, typeof PhCheckCircle> = {
  paid: PhCheckCircle,
  upcoming: PhClock,
  'due-soon': PhWarningCircle,
  overdue: PhXCircle,
};

const bars = computed(() =>
  items.value
    .slice()
    .sort((a, b) => Number(b.amount) - Number(a.amount))
    .slice(0, 8)
    .map((b) => ({ label: b.counterparty, value: Number(b.amount) })),
);

const monthlyTotal = computed(() =>
  items.value.reduce((acc, b) => acc + Number(b.amount), 0),
);

const sortedItems = computed(() => {
  const statusOrder: BillStatus[] = ['overdue', 'due-soon', 'upcoming', 'paid'];
  return items.value.slice().sort((a, b) => {
    const da = statusOrder.indexOf(a.status);
    const db = statusOrder.indexOf(b.status);
    if (da !== db) return da - db;
    return new Date(a.nextDueAt).getTime() - new Date(b.nextDueAt).getTime();
  });
});

onMounted(async () => {
  try {
    [items.value, summary.value] = await Promise.all([service.list(), service.summary()]);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="flex flex-col gap-8">
    <header>
      <h1 class="font-display text-2xl sm:text-3xl">Pagos recurrentes</h1>
      <p class="text-sm text-fg-muted mt-1">Suscripciones y obligaciones mensuales.</p>
    </header>

    <div v-if="loading" class="flex justify-center py-16 text-fg-muted"><AppSpinner /></div>

    <template v-else>
      <section v-if="summary" class="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatTile tone="accent" label="Total mensual" :value="formatMoney(monthlyTotal)" />
        <StatTile tone="income" label="Pagado (mes)" :value="formatMoney(summary.paidTotal)" />
        <StatTile tone="neutral" label="Próximos" :value="formatMoney(summary.upcomingTotal)" />
        <StatTile tone="expense" label="Por vencer" :value="formatMoney(summary.dueSoonTotal)" />
      </section>

      <AppCard v-if="bars.length">
        <SectionHeader title="Montos por proveedor" />
        <ChartBar :bars="bars" :height="240" />
      </AppCard>

      <AppCard :padded="false">
        <EmptyState v-if="!items.length" title="Sin pagos recurrentes" />
        <div v-else class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr
                class="text-[11px] text-fg-subtle uppercase tracking-widest border-b border-border"
              >
                <th class="text-left font-medium px-4 sm:px-5 py-3">Proveedor</th>
                <th class="text-left font-medium px-3 py-3 hidden md:table-cell">Categoría</th>
                <th class="text-left font-medium px-3 py-3 hidden lg:table-cell">Frecuencia</th>
                <th class="text-left font-medium px-3 py-3 hidden sm:table-cell">
                  Próximo vencimiento
                </th>
                <th class="text-left font-medium px-3 py-3">Estado</th>
                <th class="text-right font-medium px-4 sm:px-5 py-3">Monto</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="b in sortedItems"
                :key="b.id"
                class="hover:bg-surface-raised/40 transition-colors"
              >
                <td class="px-4 sm:px-5 py-3">
                  <div class="flex items-center gap-3 min-w-0">
                    <AppAvatar :name="b.counterparty" :url="b.avatarUrl" />
                    <div class="min-w-0">
                      <p class="text-sm text-fg truncate">{{ b.counterparty }}</p>
                      <p class="text-xs text-fg-subtle md:hidden mt-0.5">
                        <span class="sm:hidden">{{ fmtDate(b.nextDueAt, 'd MMM') }} · </span>
                        día {{ b.dayOfMonth }}
                      </p>
                      <div class="md:hidden mt-1">
                        <CategoryTag :name="b.categoryName" />
                      </div>
                    </div>
                  </div>
                </td>
                <td class="px-3 py-3 hidden md:table-cell">
                  <CategoryTag :name="b.categoryName" />
                </td>
                <td class="px-3 py-3 hidden lg:table-cell text-fg-muted whitespace-nowrap">
                  <span class="inline-flex items-center gap-1.5">
                    <PhCalendarBlank :size="14" class="text-fg-subtle" />
                    Mensual · día {{ b.dayOfMonth }}
                  </span>
                </td>
                <td class="px-3 py-3 hidden sm:table-cell text-fg-muted whitespace-nowrap">
                  {{ fmtDate(b.nextDueAt) }}
                </td>
                <td class="px-3 py-3">
                  <AppBadge :tone="tone[b.status]">
                    <component :is="statusIcon[b.status]" :size="12" weight="bold" />
                    {{ statusLabel[b.status] }}
                  </AppBadge>
                </td>
                <td
                  class="px-4 sm:px-5 py-3 text-right font-medium text-fg whitespace-nowrap tabular-nums"
                >
                  {{ formatMoney(b.amount) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </AppCard>
    </template>
  </div>
</template>
