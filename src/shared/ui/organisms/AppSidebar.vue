<script setup lang="ts">
import {
  PhHouse,
  PhReceipt,
  PhChartPieSlice,
  PhTarget,
  PhArrowsClockwise,
  PhCalculator,
  PhSignOut,
  PhMoon,
  PhSun,
  PhChartLineUp,
} from '@phosphor-icons/vue';
import { useAuthStore } from '@/modules/auth/stores/auth-store';
import { useTheme } from '@/shared/composables/useTheme';

const auth = useAuthStore();
const { theme, toggle, label } = useTheme();

const links = [
  { to: '/', label: 'Resumen', icon: PhHouse },
  { to: '/transactions', label: 'Transacciones', icon: PhReceipt },
  { to: '/budgets', label: 'Presupuestos', icon: PhChartPieSlice },
  { to: '/pots', label: 'Metas', icon: PhTarget },
  { to: '/recurring-bills', label: 'Recurrentes', icon: PhArrowsClockwise },
  { to: '/calculator', label: 'Calculadora', icon: PhCalculator },
];
</script>

<template>
  <aside
    class="hidden md:flex flex-col w-60 shrink-0 h-dvh sticky top-0 border-r border-border"
  >
    <div class="px-5 py-6 border-b border-border flex items-center gap-3">
      <div
        class="size-10 rounded-control flex items-center justify-center text-accent-fg"
        :style="{ background: 'var(--s-gradient-hero)' }"
      >
        <PhChartLineUp :size="20" weight="bold" />
      </div>
      <div>
        <p class="font-display text-lg text-fg tracking-tight leading-tight">Finanzapp</p>
        <p class="text-xs text-fg-subtle">Finanzas personales</p>
      </div>
    </div>

    <nav class="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
      <router-link
        v-for="l in links"
        :key="l.to"
        :to="l.to"
        class="flex items-center gap-3 h-10 px-3 rounded-control text-sm text-fg-muted hover:text-fg hover:bg-surface-raised transition-colors"
      >
        <component :is="l.icon" :size="18" weight="duotone" />
        {{ l.label }}
      </router-link>
    </nav>

    <div class="p-3 border-t border-border flex flex-col gap-1">
      <div
        v-if="auth.user"
        class="flex items-center gap-2 px-3 py-2 rounded-control bg-surface-sunken/60"
      >
        <div
          class="size-8 rounded-pill bg-accent/15 text-accent flex items-center justify-center text-sm font-medium shrink-0"
        >
          {{ auth.user.name.slice(0, 1).toUpperCase() }}
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-sm text-fg truncate leading-tight">{{ auth.user.name }}</p>
          <p class="text-xs text-fg-subtle truncate leading-tight">{{ auth.user.email }}</p>
        </div>
      </div>

      <button
        class="flex items-center justify-between h-10 px-3 rounded-control text-sm text-fg-muted hover:text-fg hover:bg-surface-raised"
        @click="toggle"
      >
        <span class="flex items-center gap-2">
          <component :is="theme === 'dark' ? PhMoon : PhSun" :size="16" weight="duotone" />
          Tema
        </span>
        <span class="text-xs text-fg-subtle">{{ label[theme] }}</span>
      </button>
      <button
        class="flex items-center gap-2 h-10 px-3 rounded-control text-sm text-fg-muted hover:text-danger hover:bg-danger/10"
        @click="auth.logout()"
      >
        <PhSignOut :size="16" weight="duotone" />
        Cerrar sesión
      </button>
    </div>
  </aside>
</template>
