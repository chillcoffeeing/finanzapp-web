<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import {
  PhMagnifyingGlass,
  PhPlus,
  PhTrash,
  PhFunnel,
  PhArrowsDownUp,
  PhCaretLeft,
  PhCaretRight,
  PhArrowUpRight,
  PhArrowDownLeft,
  PhRepeat,
} from '@phosphor-icons/vue';
import AppCard from '@/shared/ui/atoms/AppCard.vue';
import AppAvatar from '@/shared/ui/atoms/AppAvatar.vue';
import AppSelect from '@/shared/ui/atoms/AppSelect.vue';
import AppSpinner from '@/shared/ui/atoms/AppSpinner.vue';
import AppButton from '@/shared/ui/atoms/AppButton.vue';
import AppIconButton from '@/shared/ui/atoms/AppIconButton.vue';
import EmptyState from '@/shared/ui/molecules/EmptyState.vue';
import SectionHeader from '@/shared/ui/molecules/SectionHeader.vue';
import CategoryTag from '@/shared/ui/molecules/CategoryTag.vue';
import ChartBar from '@/shared/ui/organisms/ChartBar.vue';
import TransactionFormModal from '../components/TransactionFormModal.vue';
import { HttpTransactionsService } from '../services/transactions-service';
import { http } from '@/shared/lib/http';
import { formatMoney } from '@/shared/lib/money';
import { fmtDate } from '@/shared/lib/date';
import type { Category, Pagination } from '@/shared/types/finance';

const service = new HttpTransactionsService(http);

const q = ref('');
const sort = ref('date-desc');
const categoryId = ref('');
const page = ref(1);
const pageSize = 10;

const loading = ref(false);
const result = ref<Pagination | null>(null);
const categories = ref<Category[]>([]);
const showModal = ref(false);

const sortOptions = [
  { value: 'date-desc', label: 'Más recientes' },
  { value: 'date-asc', label: 'Más antiguas' },
  { value: 'amount-desc', label: 'Monto ↓' },
  { value: 'amount-asc', label: 'Monto ↑' },
  { value: 'name-asc', label: 'A → Z' },
  { value: 'name-desc', label: 'Z → A' },
];

const fetch = async () => {
  loading.value = true;
  try {
    result.value = await service.list({
      q: q.value || undefined,
      categoryId: categoryId.value || undefined,
      sort: sort.value,
      page: page.value,
      pageSize,
    });
  } finally {
    loading.value = false;
  }
};

const debouncedFetch = useDebounceFn(fetch, 250);

watch([sort, categoryId], () => { page.value = 1; fetch(); });
watch(q, () => { page.value = 1; debouncedFetch(); });
watch(page, () => fetch());

onMounted(async () => {
  categories.value = await service.listCategories();
  await fetch();
});

const totalPages = computed(() => Math.max(1, Math.ceil((result.value?.total ?? 0) / pageSize)));

const chartBars = computed(() => {
  if (!result.value) return [];
  const byCat = new Map<string, number>();
  for (const t of result.value.items) {
    const n = Number(t.amount);
    if (n >= 0) continue;
    byCat.set(t.categoryName, (byCat.get(t.categoryName) ?? 0) + Math.abs(n));
  }
  return Array.from(byCat.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([label, value]) => ({ label, value }));
});

const clearFilters = () => {
  q.value = '';
  categoryId.value = '';
  sort.value = 'date-desc';
};

const handleDelete = async (id: string) => {
  if (!confirm('¿Eliminar esta transacción?')) return;
  await service.delete(id);
  await fetch();
};
</script>

<template>
  <div class="flex flex-col gap-6">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl">Transacciones</h1>
        <p class="text-sm text-fg-muted mt-1">Todo el movimiento: buscable y ordenable.</p>
      </div>
      <AppButton @click="showModal = true">
        <PhPlus :size="16" weight="bold" />
        Nueva transacción
      </AppButton>
    </header>

    <AppCard :padded="false">
      <div class="p-4 sm:p-5 flex flex-col gap-3">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_220px_220px] gap-3">
          <div class="relative">
            <PhMagnifyingGlass
              :size="16"
              class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle"
            />
            <input
              v-model="q"
              placeholder="Buscar origen o descripción..."
              class="h-10 w-full rounded-control bg-surface-sunken text-fg placeholder:text-fg-subtle border border-border hover:border-border-strong focus:border-accent pl-9 pr-3 text-sm outline-none transition-colors"
            />
          </div>

          <div class="relative">
            <PhFunnel
              :size="16"
              class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle pointer-events-none"
            />
            <AppSelect
              v-model="categoryId"
              class="pl-9"
              :options="[{ value: '', label: 'Todas las categorías' }, ...categories.map(c => ({ value: c.id, label: c.name }))]"
            />
          </div>

          <div class="relative">
            <PhArrowsDownUp
              :size="16"
              class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle pointer-events-none"
            />
            <AppSelect v-model="sort" class="pl-9" :options="sortOptions" />
          </div>
        </div>
        <div v-if="q || categoryId || sort !== 'date-desc'" class="flex justify-end">
          <button
            class="text-xs text-fg-muted hover:text-fg underline underline-offset-2"
            @click="clearFilters"
          >
            Limpiar filtros
          </button>
        </div>
      </div>
    </AppCard>

    <AppCard v-if="chartBars.length">
      <SectionHeader title="Gasto por categoría (página actual)" />
      <ChartBar :bars="chartBars" :height="240" />
    </AppCard>

    <AppCard :padded="false">
      <div v-if="loading" class="flex justify-center py-16 text-fg-muted"><AppSpinner /></div>
      <EmptyState
        v-else-if="!result?.items.length"
        title="Sin resultados"
        description="Ajusta los filtros o registra tu primera transacción."
      />
      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr
              class="text-[11px] text-fg-subtle uppercase tracking-widest border-b border-border"
            >
              <th class="text-left font-medium px-4 sm:px-5 py-3">Contraparte</th>
              <th class="text-left font-medium px-3 py-3 hidden md:table-cell">Categoría</th>
              <th class="text-left font-medium px-3 py-3 hidden sm:table-cell">Fecha</th>
              <th class="text-left font-medium px-3 py-3 hidden lg:table-cell">Tipo</th>
              <th class="text-right font-medium px-3 py-3">Monto</th>
              <th class="w-12 px-2 py-3"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            <tr
              v-for="tx in result.items"
              :key="tx.id"
              class="group hover:bg-surface-raised/40 transition-colors"
            >
              <td class="px-4 sm:px-5 py-3">
                <div class="flex items-center gap-3 min-w-0">
                  <AppAvatar :name="tx.counterparty" :url="tx.avatarUrl" />
                  <div class="min-w-0">
                    <p class="text-sm text-fg truncate flex items-center gap-1.5">
                      {{ tx.counterparty }}
                      <span
                        v-if="tx.isRecurring"
                        class="inline-flex items-center text-fg-subtle"
                        title="Recurrente"
                      >
                        <PhRepeat :size="12" />
                      </span>
                    </p>
                    <p
                      v-if="tx.description && tx.description !== tx.counterparty"
                      class="text-xs text-fg-subtle truncate"
                    >
                      {{ tx.description }}
                    </p>
                    <div class="md:hidden mt-1 flex items-center gap-2">
                      <CategoryTag :name="tx.categoryName" :slug="tx.categorySlug" />
                      <span class="text-[11px] text-fg-subtle sm:hidden">
                        {{ fmtDate(tx.date, 'd MMM yy') }}
                      </span>
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-3 py-3 hidden md:table-cell">
                <CategoryTag :name="tx.categoryName" :slug="tx.categorySlug" />
              </td>
              <td class="px-3 py-3 hidden sm:table-cell text-fg-muted whitespace-nowrap">
                {{ fmtDate(tx.date) }}
              </td>
              <td class="px-3 py-3 hidden lg:table-cell">
                <span
                  class="inline-flex items-center gap-1.5 text-xs"
                  :class="Number(tx.amount) < 0 ? 'text-expense' : 'text-income'"
                >
                  <component
                    :is="Number(tx.amount) < 0 ? PhArrowDownLeft : PhArrowUpRight"
                    :size="14"
                    weight="bold"
                  />
                  {{ Number(tx.amount) < 0 ? 'Gasto' : 'Ingreso' }}
                </span>
              </td>
              <td
                class="px-3 py-3 text-right font-medium whitespace-nowrap tabular-nums"
                :class="Number(tx.amount) < 0 ? 'text-expense' : 'text-income'"
              >
                {{ formatMoney(tx.amount, { signed: true }) }}
              </td>
              <td class="px-2 py-3 w-12">
                <AppIconButton
                  label="Eliminar"
                  size="sm"
                  tone="danger"
                  class="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                  @click="handleDelete(tx.id)"
                >
                  <PhTrash :size="16" />
                </AppIconButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="result && result.total > pageSize"
        class="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-border"
      >
        <p class="text-xs text-fg-subtle">
          Página {{ page }} de {{ totalPages }} · {{ result.total }} en total
        </p>
        <div class="flex gap-2">
          <AppButton variant="secondary" size="sm" :disabled="page <= 1" @click="page--">
            <PhCaretLeft :size="14" /> Anterior
          </AppButton>
          <AppButton variant="secondary" size="sm" :disabled="page >= totalPages" @click="page++">
            Siguiente <PhCaretRight :size="14" />
          </AppButton>
        </div>
      </div>
    </AppCard>

    <TransactionFormModal
      v-model="showModal"
      :categories="categories"
      @created="fetch"
    />
  </div>
</template>
