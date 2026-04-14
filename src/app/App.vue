<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import AppLayout from '@/shared/ui/templates/AppLayout.vue';
import { useAuthStore } from '@/modules/auth/stores/auth-store';
import { useTheme } from '@/shared/composables/useTheme';

const auth = useAuthStore();
const route = useRoute();
useTheme();

onMounted(() => {
  auth.loadMe();
});
</script>

<template>
  <router-view v-if="route.meta.public" />
  <AppLayout v-else>
    <router-view />
  </AppLayout>
</template>
