<script setup lang="ts">
import AppSidebar from '../organisms/AppSidebar.vue';
import AppBottomNav from '../organisms/AppBottomNav.vue';
</script>

<template>
  <div class="min-h-dvh flex bg-bg text-fg">
    <AppSidebar />
    <main class="flex-1 min-w-0">
      <div class="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-8">
        <slot />
      </div>
    </main>
    <AppBottomNav />
  </div>
</template>
