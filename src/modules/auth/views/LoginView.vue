<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import {
  PhEnvelopeSimple,
  PhLockSimple,
  PhEye,
  PhEyeSlash,
  PhSignIn,
  PhInfo,
  PhWarningCircle,
} from '@phosphor-icons/vue';
import AuthLayout from '@/shared/ui/templates/AuthLayout.vue';
import AppButton from '@/shared/ui/atoms/AppButton.vue';
import { useAuthStore } from '../stores/auth-store';

const email = ref('demo@finance.app');
const password = ref('demo1234');
const showPassword = ref(false);
const auth = useAuthStore();
const router = useRouter();

const submit = async () => {
  try {
    await auth.login(email.value, password.value);
    router.replace('/');
  } catch {
    /* auth.error already set */
  }
};
</script>

<template>
  <AuthLayout>
    <div class="flex flex-col gap-2 mb-8">
      <h1 class="font-display text-3xl tracking-tight">Bienvenido</h1>
      <p class="text-sm text-fg-muted">
        Inicia sesión para continuar con tus finanzas.
      </p>
    </div>

    <form class="flex flex-col gap-4" @submit.prevent="submit">
      <div class="flex flex-col gap-1.5">
        <label for="email" class="text-xs font-medium text-fg-muted uppercase tracking-wider">
          Correo electrónico
        </label>
        <div class="relative">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle">
            <PhEnvelopeSimple :size="18" />
          </span>
          <input
            id="email"
            v-model="email"
            type="email"
            autocomplete="email"
            required
            placeholder="tu@ejemplo.com"
            class="h-11 w-full rounded-control bg-surface-sunken text-fg placeholder:text-fg-subtle border border-border hover:border-border-strong focus:border-accent pl-10 pr-3 text-sm outline-none transition-colors"
          />
        </div>
      </div>

      <div class="flex flex-col gap-1.5">
        <div class="flex items-center justify-between">
          <label for="password" class="text-xs font-medium text-fg-muted uppercase tracking-wider">
            Contraseña
          </label>
          <RouterLink
            to="/forgot-password"
            class="text-xs text-accent hover:text-accent-hover"
          >
            ¿Olvidaste tu contraseña?
          </RouterLink>
        </div>
        <div class="relative">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle">
            <PhLockSimple :size="18" />
          </span>
          <input
            id="password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            required
            class="h-11 w-full rounded-control bg-surface-sunken text-fg placeholder:text-fg-subtle border border-border hover:border-border-strong focus:border-accent pl-10 pr-11 text-sm outline-none transition-colors"
          />
          <button
            type="button"
            class="absolute right-2 top-1/2 -translate-y-1/2 size-7 rounded-control text-fg-muted hover:text-fg hover:bg-surface-raised flex items-center justify-center"
            :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
            @click="showPassword = !showPassword"
          >
            <component :is="showPassword ? PhEyeSlash : PhEye" :size="16" />
          </button>
        </div>
      </div>

      <label class="flex items-center gap-2 text-sm text-fg-muted select-none">
        <input
          type="checkbox"
          class="size-4 rounded-sm bg-surface-sunken border border-border accent-(--s-accent)"
        />
        Recordarme en este dispositivo
      </label>

      <p
        v-if="auth.error"
        class="flex items-start gap-2 text-sm text-danger bg-danger/10 border border-danger/30 rounded-control px-3 py-2"
      >
        <PhWarningCircle :size="18" class="mt-0.5 shrink-0" />
        {{ auth.error }}
      </p>

      <AppButton type="submit" :loading="auth.loading" block size="lg">
        <PhSignIn :size="18" weight="bold" />
        Entrar a mi cuenta
      </AppButton>
    </form>

    <div
      class="mt-8 flex items-start gap-3 rounded-control border border-accent/30 bg-accent/5 p-4 text-sm"
    >
      <PhInfo :size="20" class="text-accent shrink-0 mt-0.5" />
      <div class="text-fg-muted">
        <p class="text-fg font-medium">Cuenta demo</p>
        <p class="mt-1">
          Correo: <span class="font-mono text-fg">demo@finance.app</span><br />
          Contraseña: <span class="font-mono text-fg">demo1234</span>
        </p>
      </div>
    </div>

    <p class="mt-8 text-center text-sm text-fg-muted">
      ¿Aún no tienes cuenta?
      <RouterLink to="/register" class="text-accent hover:text-accent-hover font-medium">
        Crea una
      </RouterLink>
    </p>
  </AuthLayout>
</template>
