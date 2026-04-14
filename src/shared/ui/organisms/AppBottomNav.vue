<script setup lang="ts">
import {
  PhHouse,
  PhReceipt,
  PhChartPieSlice,
  PhTarget,
  PhCalculator,
} from '@phosphor-icons/vue';

const links = [
  { to: '/', label: 'Inicio', icon: PhHouse },
  { to: '/transactions', label: 'Movim.', icon: PhReceipt },
  { to: '/budgets', label: 'Presup.', icon: PhChartPieSlice },
  { to: '/pots', label: 'Metas', icon: PhTarget },
  { to: '/calculator', label: 'Calc.', icon: PhCalculator },
];
</script>

<template>
  <nav
    class="md:hidden fixed bottom-0 inset-x-0 z-20 border-t border-border flex items-center justify-around h-16 pb-[env(safe-area-inset-bottom)]"
  >
    <router-link
      v-for="l in links"
      :key="l.to"
      :to="l.to"
      class="flex flex-col items-center gap-1 text-[11px] text-fg-muted"
      active-class="!text-accent"
    >
      <component :is="l.icon" :size="20" weight="duotone" />
      {{ l.label }}
    </router-link>
  </nav>
</template>
