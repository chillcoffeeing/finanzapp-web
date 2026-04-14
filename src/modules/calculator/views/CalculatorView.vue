<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import {
  PhCalculator,
  PhTrendUp,
  PhCoins,
  PhCurrencyCircleDollar,
  PhPercent,
  PhCalendarBlank,
  PhRepeat,
  PhInfo,
} from '@phosphor-icons/vue';
import AppCard from '@/shared/ui/atoms/AppCard.vue';
import AppInput from '@/shared/ui/atoms/AppInput.vue';
import AppSelect from '@/shared/ui/atoms/AppSelect.vue';
import FormField from '@/shared/ui/molecules/FormField.vue';
import StatTile from '@/shared/ui/molecules/StatTile.vue';
import SectionHeader from '@/shared/ui/molecules/SectionHeader.vue';
import ChartLine from '@/shared/ui/organisms/ChartLine.vue';
import { computeCompoundInterest } from '../composables/useCompoundInterest';
import { formatMoney } from '@/shared/lib/money';

const inputs = reactive({
  principal: '10000',
  monthlyContribution: '500',
  annualRate: '8',
  years: '20',
  compoundsPerYear: 12,
});

const compoundOptions = [
  { value: '1', label: 'Anual (1)' },
  { value: '2', label: 'Semestral (2)' },
  { value: '4', label: 'Trimestral (4)' },
  { value: '12', label: 'Mensual (12)' },
  { value: '365', label: 'Diario (365)' },
];

const compoundsStr = computed({
  get: () => String(inputs.compoundsPerYear),
  set: (v: string) => { inputs.compoundsPerYear = Number(v); },
});

const result = computed(() => computeCompoundInterest(inputs));

const labels = computed(() => result.value.schedule.map((s) => `Año ${s.year}`));
// Colors come from the active theme palette (handled inside ChartLine).
const series = computed(() => [
  {
    label: 'Saldo proyectado',
    values: result.value.schedule.map((s) => Number(s.balance.toFixed(2))),
    fill: true,
  },
  {
    label: 'Aportes acumulados',
    values: result.value.schedule.map((s) => Number(s.contributed.toFixed(2))),
  },
  {
    label: 'Interés generado',
    values: result.value.schedule.map((s) => Number(s.interest.toFixed(2))),
  },
]);

// guardrails — keep numeric
const sanitize = (key: keyof typeof inputs, value: string) => {
  if (key === 'compoundsPerYear') return;
  inputs[key] = value.replace(/[^\d.]/g, '') as never;
};

watch(
  () => inputs.principal,
  (v) => sanitize('principal', v),
);
watch(
  () => inputs.monthlyContribution,
  (v) => sanitize('monthlyContribution', v),
);
watch(
  () => inputs.annualRate,
  (v) => sanitize('annualRate', v),
);
watch(
  () => inputs.years,
  (v) => sanitize('years', v),
);
</script>

<template>
  <div class="flex flex-col gap-8">
    <header>
      <h1 class="font-display text-2xl sm:text-3xl flex items-center gap-3">
        <span class="size-10 rounded-control bg-accent/15 text-accent flex items-center justify-center">
          <PhCalculator :size="22" weight="bold" />
        </span>
        Interés compuesto
      </h1>
      <p class="text-sm text-fg-muted mt-2">
        Proyecta cuánto crecerá tu inversión a lo largo del tiempo con aportes regulares.
      </p>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-4">
      <!-- Inputs panel -->
      <AppCard>
        <SectionHeader title="Parámetros" />
        <form class="flex flex-col gap-4" @submit.prevent>
          <FormField id="ci-principal" label="Capital inicial">
            <div class="relative">
              <PhCoins :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
              <AppInput id="ci-principal" v-model="inputs.principal" class="pl-9" />
            </div>
          </FormField>

          <FormField id="ci-monthly" label="Aporte mensual">
            <div class="relative">
              <PhCurrencyCircleDollar
                :size="16"
                class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle"
              />
              <AppInput id="ci-monthly" v-model="inputs.monthlyContribution" class="pl-9" />
            </div>
          </FormField>

          <FormField id="ci-rate" label="Tasa anual nominal (%)">
            <div class="relative">
              <PhPercent :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
              <AppInput id="ci-rate" v-model="inputs.annualRate" class="pl-9" />
            </div>
          </FormField>

          <FormField id="ci-years" label="Plazo (años)">
            <div class="relative">
              <PhCalendarBlank
                :size="16"
                class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle"
              />
              <AppInput id="ci-years" v-model="inputs.years" class="pl-9" />
            </div>
          </FormField>

          <FormField id="ci-comp" label="Frecuencia de capitalización">
            <div class="relative">
              <PhRepeat :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle pointer-events-none" />
              <AppSelect id="ci-comp" v-model="compoundsStr" :options="compoundOptions" class="pl-9" />
            </div>
          </FormField>

          <div class="flex items-start gap-2 text-xs text-fg-muted bg-info/10 border border-info/30 rounded-control p-3">
            <PhInfo :size="16" class="text-info shrink-0 mt-0.5" />
            <p>
              La fórmula combina <em>FV = P(1+i)<sup>n</sup> + PMT · ((1+i)<sup>n</sup>−1)/i</em>
              donde <em>i</em> es la tasa por periodo.
            </p>
          </div>
        </form>
      </AppCard>

      <!-- Results -->
      <div class="flex flex-col gap-4">
        <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatTile
            size="sm"
            tone="accent"
            label="Saldo final"
            :value="formatMoney(result.finalBalance.toFixed(2))"
          />
          <StatTile
            size="sm"
            label="Aportes totales"
            :value="formatMoney(result.totalContributed.toFixed(2))"
          />
          <StatTile
            size="sm"
            tone="income"
            label="Interés generado"
            :value="formatMoney(result.totalInterest.toFixed(2))"
          />
        </section>

        <AppCard>
          <SectionHeader title="Proyección a lo largo del tiempo" />
          <ChartLine :labels="labels" :series="series" :height="320" />
        </AppCard>

        <AppCard :padded="false">
          <div class="p-5 pb-0 flex items-center gap-2">
            <PhTrendUp :size="18" class="text-accent" />
            <h3 class="font-display text-base">Tabla por año</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm mt-3">
              <thead class="text-xs text-fg-subtle uppercase tracking-wider">
                <tr class="border-b border-border">
                  <th class="text-left font-medium px-5 py-3">Año</th>
                  <th class="text-right font-medium px-5 py-3">Aportado</th>
                  <th class="text-right font-medium px-5 py-3">Interés</th>
                  <th class="text-right font-medium px-5 py-3">Saldo</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in result.schedule"
                  :key="row.year"
                  class="border-b border-border/60 last:border-0 hover:bg-surface-raised/50"
                >
                  <td class="px-5 py-2.5 font-mono text-fg-muted">{{ row.year }}</td>
                  <td class="px-5 py-2.5 text-right">{{ formatMoney(row.contributed.toFixed(2)) }}</td>
                  <td class="px-5 py-2.5 text-right text-income">
                    {{ formatMoney(row.interest.toFixed(2)) }}
                  </td>
                  <td class="px-5 py-2.5 text-right font-medium">
                    {{ formatMoney(row.balance.toFixed(2)) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </AppCard>
      </div>
    </div>
  </div>
</template>
