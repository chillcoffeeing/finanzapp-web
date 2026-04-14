<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { PhPlus, PhPencilSimple, PhTrash, PhArrowDown, PhArrowUp } from '@phosphor-icons/vue';
import AppCard from '@/shared/ui/atoms/AppCard.vue';
import AppButton from '@/shared/ui/atoms/AppButton.vue';
import AppInput from '@/shared/ui/atoms/AppInput.vue';
import AppProgress from '@/shared/ui/atoms/AppProgress.vue';
import AppSpinner from '@/shared/ui/atoms/AppSpinner.vue';
import AppIconButton from '@/shared/ui/atoms/AppIconButton.vue';
import EmptyState from '@/shared/ui/molecules/EmptyState.vue';
import SectionHeader from '@/shared/ui/molecules/SectionHeader.vue';
import StatTile from '@/shared/ui/molecules/StatTile.vue';
import ChartBar from '@/shared/ui/organisms/ChartBar.vue';
import PotFormModal from '../components/PotFormModal.vue';
import { HttpPotsService } from '../services/pots-service';
import { http } from '@/shared/lib/http';
import { formatMoney } from '@/shared/lib/money';
import type { Pot } from '@/shared/types/finance';

const service = new HttpPotsService(http);
const pots = ref<Pot[]>([]);
const loading = ref(true);
const amounts = ref<Record<string, string>>({});
const busy = ref<string | null>(null);
const err = ref<Record<string, string>>({});
const showModal = ref(false);
const editing = ref<Pot | null>(null);

const totals = computed(() => {
  let saved = 0, target = 0;
  for (const p of pots.value) {
    saved += Number(p.total);
    target += Number(p.target);
  }
  return { saved, target, remaining: Math.max(0, target - saved) };
});

const bars = computed(() =>
  pots.value.map((p) => ({ label: p.name, value: Number(p.total), color: p.themeColor })),
);

const fetch = async () => {
  pots.value = await service.list();
};

onMounted(async () => {
  try { await fetch(); } finally { loading.value = false; }
});

const update = (pot: Pot) => {
  const idx = pots.value.findIndex((p) => p.id === pot.id);
  if (idx >= 0) pots.value[idx] = pot;
};

const act = async (pot: Pot, op: 'deposit' | 'withdraw') => {
  const amount = amounts.value[pot.id]?.trim();
  err.value[pot.id] = '';
  if (!amount || !/^\d+(\.\d{1,2})?$/.test(amount)) {
    err.value[pot.id] = 'Ingresa un monto válido';
    return;
  }
  busy.value = pot.id + op;
  try {
    const updated = op === 'deposit'
      ? await service.deposit(pot.id, amount)
      : await service.withdraw(pot.id, amount);
    update(updated);
    amounts.value[pot.id] = '';
  } catch (e: unknown) {
    const ax = e as { response?: { data?: { error?: { message?: string } } } };
    err.value[pot.id] = ax.response?.data?.error?.message ?? 'Error';
  } finally {
    busy.value = null;
  }
};

const openNew = () => { editing.value = null; showModal.value = true; };
const openEdit = (p: Pot) => { editing.value = p; showModal.value = true; };
const handleDelete = async (p: Pot) => {
  if (!confirm(`¿Eliminar la meta "${p.name}"?`)) return;
  await service.delete(p.id);
  await fetch();
};
</script>

<template>
  <div class="flex flex-col gap-8">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl">Metas de ahorro</h1>
        <p class="text-sm text-fg-muted mt-1">Dinero reservado para metas concretas.</p>
      </div>
      <AppButton @click="openNew">
        <PhPlus :size="16" weight="bold" /> Nueva meta
      </AppButton>
    </header>

    <div v-if="loading" class="flex justify-center py-16 text-fg-muted"><AppSpinner /></div>

    <template v-else>
      <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatTile tone="accent" label="Ahorrado" :value="formatMoney(totals.saved)" />
        <StatTile label="Meta total" :value="formatMoney(totals.target)" />
        <StatTile tone="expense" label="Falta" :value="formatMoney(totals.remaining)" />
      </section>

      <AppCard v-if="bars.length">
        <SectionHeader title="Progreso por meta" />
        <ChartBar :bars="bars" :height="220" />
      </AppCard>

      <section class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <EmptyState v-if="!pots.length" class="col-span-full" title="Aún no tienes metas">
          <AppButton class="mt-4" @click="openNew">
            <PhPlus :size="16" weight="bold" /> Crear mi primera meta
          </AppButton>
        </EmptyState>
        <AppCard v-for="p in pots" :key="p.id">
          <div class="flex items-start justify-between mb-3 gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="size-3 rounded-pill shrink-0" :style="{ background: p.themeColor }" />
              <p class="font-medium truncate">{{ p.name }}</p>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <p class="font-display text-lg sm:text-xl whitespace-nowrap mr-1">
                {{ formatMoney(p.total) }}
              </p>
              <AppIconButton label="Editar" size="sm" @click="openEdit(p)">
                <PhPencilSimple :size="14" />
              </AppIconButton>
              <AppIconButton label="Eliminar" size="sm" tone="danger" @click="handleDelete(p)">
                <PhTrash :size="14" />
              </AppIconButton>
            </div>
          </div>
          <AppProgress :value="Number(p.total)" :max="Number(p.target)" :color="p.themeColor" />
          <p class="mt-2 text-xs text-fg-subtle">Meta {{ formatMoney(p.target) }}</p>

          <div class="mt-4 flex flex-col sm:flex-row gap-2">
            <AppInput v-model="amounts[p.id] as string" placeholder="0.00" />
            <div class="flex gap-2">
              <AppButton
                variant="secondary"
                size="sm"
                :loading="busy === p.id + 'deposit'"
                @click="act(p, 'deposit')"
              >
                <PhArrowDown :size="14" weight="bold" /> Depositar
              </AppButton>
              <AppButton
                variant="ghost"
                size="sm"
                :loading="busy === p.id + 'withdraw'"
                @click="act(p, 'withdraw')"
              >
                <PhArrowUp :size="14" weight="bold" /> Retirar
              </AppButton>
            </div>
          </div>
          <p v-if="err[p.id]" class="mt-2 text-xs text-danger">{{ err[p.id] }}</p>
        </AppCard>
      </section>
    </template>

    <PotFormModal v-model="showModal" :editing="editing" @saved="fetch" />
  </div>
</template>
