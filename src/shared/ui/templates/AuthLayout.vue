<template>
  <div class="min-h-dvh relative overflow-hidden flex bg-bg text-fg">
    <!-- Decorative gradient panel on the left (hidden on mobile) -->
    <aside
      class="hidden lg:flex flex-col justify-between p-12 w-[52%] relative overflow-hidden"
      aria-hidden="true"
    >
      <div
        class="absolute inset-0"
        :style="{
          background: 'var(--s-gradient-hero)',
          opacity: 0.92,
        }"
      />
      <div
        class="absolute inset-0"
        style="background: radial-gradient(60rem 40rem at 30% 20%, rgb(255 255 255 / 0.15), transparent 60%)"
      />
      <div
        class="absolute inset-0 opacity-30"
        style="
          background-image:
            linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px);
          background-size: 56px 56px;
          mask-image: radial-gradient(ellipse at center, black 30%, transparent 80%);
        "
      />

      <div class="relative z-10 flex items-center gap-3 text-white">
        <div class="size-10 rounded-control bg-white/20 backdrop-blur flex items-center justify-center">
          <PhChartLineUp :size="22" weight="bold" />
        </div>
        <p class="font-display text-xl tracking-tight">Finanzapp</p>
      </div>

      <div class="relative z-10 text-white">
        <p class="font-display text-4xl leading-tight tracking-tight">
          Toma el control<br />
          de tu dinero.
        </p>
        <p class="mt-4 text-white/80 max-w-sm leading-relaxed">
          Presupuestos, metas de ahorro, transacciones y cálculos financieros en un solo lugar.
        </p>

        <ul class="mt-10 grid grid-cols-2 gap-4 max-w-sm">
          <li class="flex items-start gap-3">
            <div class="size-8 rounded-control bg-white/15 backdrop-blur flex items-center justify-center shrink-0">
              <PhTarget :size="16" weight="bold" />
            </div>
            <div>
              <p class="text-sm font-medium">Metas</p>
              <p class="text-xs text-white/70">Ahorro con rumbo</p>
            </div>
          </li>
          <li class="flex items-start gap-3">
            <div class="size-8 rounded-control bg-white/15 backdrop-blur flex items-center justify-center shrink-0">
              <PhChartPieSlice :size="16" weight="bold" />
            </div>
            <div>
              <p class="text-sm font-medium">Presupuestos</p>
              <p class="text-xs text-white/70">Límites por categoría</p>
            </div>
          </li>
          <li class="flex items-start gap-3">
            <div class="size-8 rounded-control bg-white/15 backdrop-blur flex items-center justify-center shrink-0">
              <PhReceipt :size="16" weight="bold" />
            </div>
            <div>
              <p class="text-sm font-medium">Transacciones</p>
              <p class="text-xs text-white/70">Todo el movimiento</p>
            </div>
          </li>
          <li class="flex items-start gap-3">
            <div class="size-8 rounded-control bg-white/15 backdrop-blur flex items-center justify-center shrink-0">
              <PhCalculator :size="16" weight="bold" />
            </div>
            <div>
              <p class="text-sm font-medium">Calculadora</p>
              <p class="text-xs text-white/70">Interés compuesto</p>
            </div>
          </li>
        </ul>
      </div>

      <p class="relative z-10 text-xs text-white/60">
        © {{ new Date().getFullYear() }} Finanzapp
      </p>
    </aside>

    <!-- Form panel -->
    <div class="flex-1 flex flex-col items-center justify-center px-4 sm:px-10 py-8">
      <div class="w-full max-w-sm">
        <div class="lg:hidden flex items-center justify-center gap-2 mb-8">
          <div class="size-9 rounded-control bg-accent/15 text-accent flex items-center justify-center">
            <PhChartLineUp :size="18" weight="bold" />
          </div>
          <p class="font-display text-lg tracking-tight">Finanzapp</p>
        </div>
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  PhChartLineUp,
  PhTarget,
  PhChartPieSlice,
  PhReceipt,
  PhCalculator,
} from '@phosphor-icons/vue';
</script>
