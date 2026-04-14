<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
import {
  PhEnvelopeSimple,
  PhPaperPlaneTilt,
  PhCheckCircle,
  PhArrowLeft,
  PhWarningCircle,
} from '@phosphor-icons/vue';
import AuthLayout from '@/shared/ui/templates/AuthLayout.vue';
import AppButton from '@/shared/ui/atoms/AppButton.vue';
import { useAuthStore } from '../stores/auth-store';

const email = ref('');
const sent = ref(false);
const auth = useAuthStore();

const submit = async () => {
  try {
    await auth.forgotPassword(email.value);
    sent.value = true;
  } catch {
    /* auth.error already set */
  }
};
</script>

<template>
  <AuthLayout>
    <RouterLink
      to="/login"
      class="inline-flex items-center gap-2 text-sm text-fg-muted hover:text-fg mb-6"
    >
      <PhArrowLeft :size="16" /> Volver al inicio de sesión
    </RouterLink>

    <template v-if="!sent">
      <div class="flex flex-col gap-2 mb-8">
        <h1 class="font-display text-3xl tracking-tight">¿Olvidaste tu contraseña?</h1>
        <p class="text-sm text-fg-muted">
          Ingresa tu correo y te enviaremos un enlace para crear una nueva.
        </p>
      </div>

      <form class="flex flex-col gap-4" @submit.prevent="submit">
        <div class="flex flex-col gap-1.5">
          <label for="f-email" class="text-xs font-medium text-fg-muted uppercase tracking-wider">
            Correo electrónico
          </label>
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle">
              <PhEnvelopeSimple :size="18" />
            </span>
            <input
              id="f-email"
              v-model="email"
              type="email"
              autocomplete="email"
              required
              placeholder="tu@ejemplo.com"
              class="h-11 w-full rounded-control bg-surface-sunken text-fg placeholder:text-fg-subtle border border-border hover:border-border-strong focus:border-accent pl-10 pr-3 text-sm outline-none transition-colors"
            />
          </div>
        </div>

        <p
          v-if="auth.error"
          class="flex items-start gap-2 text-sm text-danger bg-danger/10 border border-danger/30 rounded-control px-3 py-2"
        >
          <PhWarningCircle :size="18" class="mt-0.5 shrink-0" />
          {{ auth.error }}
        </p>

        <AppButton type="submit" :loading="auth.loading" block size="lg">
          <PhPaperPlaneTilt :size="18" weight="bold" />
          Enviar enlace
        </AppButton>
      </form>
    </template>

    <template v-else>
      <div
        class="flex flex-col items-center text-center gap-3 py-6"
      >
        <div
          class="size-14 rounded-pill bg-success/15 text-success flex items-center justify-center"
        >
          <PhCheckCircle :size="32" weight="duotone" />
        </div>
        <h1 class="font-display text-2xl tracking-tight mt-2">Revisa tu correo</h1>
        <p class="text-sm text-fg-muted max-w-xs">
          Si <span class="font-mono text-fg">{{ email }}</span> está registrado, recibirás un
          enlace para restablecer tu contraseña en los próximos minutos.
        </p>
        <p class="text-xs text-fg-subtle mt-2">
          ¿No lo encuentras? Revisa también tu carpeta de spam.
        </p>
        <button
          class="mt-4 text-sm text-accent hover:text-accent-hover"
          @click="sent = false"
        >
          Probar con otro correo
        </button>
      </div>
    </template>
  </AuthLayout>
</template>
