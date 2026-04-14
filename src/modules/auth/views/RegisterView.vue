<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import {
  PhEnvelopeSimple,
  PhLockSimple,
  PhUser,
  PhEye,
  PhEyeSlash,
  PhUserPlus,
  PhWarningCircle,
  PhCheckCircle,
} from '@phosphor-icons/vue';
import AuthLayout from '@/shared/ui/templates/AuthLayout.vue';
import AppButton from '@/shared/ui/atoms/AppButton.vue';
import { useAuthStore } from '../stores/auth-store';

const name = ref('');
const email = ref('');
const password = ref('');
const confirm = ref('');
const showPassword = ref(false);
const acceptTerms = ref(false);

const auth = useAuthStore();
const router = useRouter();
const localError = ref<string | null>(null);

const passwordTooShort = computed(() => password.value.length > 0 && password.value.length < 8);
const passwordMismatch = computed(
  () => confirm.value.length > 0 && password.value !== confirm.value,
);

const submit = async () => {
  localError.value = null;
  if (!acceptTerms.value) {
    localError.value = 'Debes aceptar los términos para continuar.';
    return;
  }
  if (password.value.length < 8) {
    localError.value = 'La contraseña debe tener al menos 8 caracteres.';
    return;
  }
  if (password.value !== confirm.value) {
    localError.value = 'Las contraseñas no coinciden.';
    return;
  }
  try {
    await auth.register(email.value, name.value, password.value);
    router.replace('/');
  } catch {
    /* auth.error already set */
  }
};

const errorMsg = computed(() => localError.value ?? auth.error);
</script>

<template>
  <AuthLayout>
    <div class="flex flex-col gap-2 mb-8">
      <h1 class="font-display text-3xl tracking-tight">Crea tu cuenta</h1>
      <p class="text-sm text-fg-muted">
        Empieza a tomar el control de tus finanzas en menos de un minuto.
      </p>
    </div>

    <form class="flex flex-col gap-4" @submit.prevent="submit">
      <div class="flex flex-col gap-1.5">
        <label for="r-name" class="text-xs font-medium text-fg-muted uppercase tracking-wider">
          Nombre completo
        </label>
        <div class="relative">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle">
            <PhUser :size="18" />
          </span>
          <input
            id="r-name"
            v-model="name"
            type="text"
            autocomplete="name"
            required
            placeholder="Juan Pérez"
            class="h-11 w-full rounded-control bg-surface-sunken text-fg placeholder:text-fg-subtle border border-border hover:border-border-strong focus:border-accent pl-10 pr-3 text-sm outline-none transition-colors"
          />
        </div>
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="r-email" class="text-xs font-medium text-fg-muted uppercase tracking-wider">
          Correo electrónico
        </label>
        <div class="relative">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle">
            <PhEnvelopeSimple :size="18" />
          </span>
          <input
            id="r-email"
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
        <label for="r-pass" class="text-xs font-medium text-fg-muted uppercase tracking-wider">
          Contraseña
        </label>
        <div class="relative">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle">
            <PhLockSimple :size="18" />
          </span>
          <input
            id="r-pass"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            required
            minlength="8"
            class="h-11 w-full rounded-control bg-surface-sunken text-fg placeholder:text-fg-subtle border hover:border-border-strong focus:border-accent pl-10 pr-11 text-sm outline-none transition-colors"
            :class="passwordTooShort ? 'border-danger' : 'border-border'"
          />
          <button
            type="button"
            class="absolute right-2 top-1/2 -translate-y-1/2 size-7 rounded-control text-fg-muted hover:text-fg hover:bg-surface-raised flex items-center justify-center"
            @click="showPassword = !showPassword"
            :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
          >
            <component :is="showPassword ? PhEyeSlash : PhEye" :size="16" />
          </button>
        </div>
        <p
          v-if="passwordTooShort"
          class="text-xs text-danger"
        >
          Mínimo 8 caracteres.
        </p>
        <p v-else class="text-xs text-fg-subtle">
          Usa al menos 8 caracteres. Mezcla letras, números y símbolos.
        </p>
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="r-confirm" class="text-xs font-medium text-fg-muted uppercase tracking-wider">
          Confirmar contraseña
        </label>
        <div class="relative">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle">
            <PhLockSimple :size="18" />
          </span>
          <input
            id="r-confirm"
            v-model="confirm"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            required
            class="h-11 w-full rounded-control bg-surface-sunken text-fg placeholder:text-fg-subtle border hover:border-border-strong focus:border-accent pl-10 pr-3 text-sm outline-none transition-colors"
            :class="passwordMismatch ? 'border-danger' : 'border-border'"
          />
        </div>
        <p v-if="passwordMismatch" class="text-xs text-danger">
          Las contraseñas no coinciden.
        </p>
      </div>

      <label class="flex items-start gap-2 text-sm text-fg-muted select-none">
        <input
          v-model="acceptTerms"
          type="checkbox"
          class="size-4 mt-0.5 rounded-sm bg-surface-sunken border border-border accent-(--s-accent)"
        />
        <span>
          Acepto los <a href="#" class="text-accent hover:text-accent-hover">Términos</a>
          y la <a href="#" class="text-accent hover:text-accent-hover">Política de Privacidad</a>.
        </span>
      </label>

      <p
        v-if="errorMsg"
        class="flex items-start gap-2 text-sm text-danger bg-danger/10 border border-danger/30 rounded-control px-3 py-2"
      >
        <PhWarningCircle :size="18" class="mt-0.5 shrink-0" />
        {{ errorMsg }}
      </p>

      <AppButton type="submit" :loading="auth.loading" block size="lg">
        <PhUserPlus :size="18" weight="bold" />
        Crear mi cuenta
      </AppButton>
    </form>

    <div
      class="mt-6 flex items-center gap-3 rounded-control border border-info/30 bg-info/5 p-3 text-xs text-fg-muted"
    >
      <PhCheckCircle :size="16" class="text-info shrink-0" />
      Es gratis. No te pediremos datos bancarios al registrarte.
    </div>

    <p class="mt-8 text-center text-sm text-fg-muted">
      ¿Ya tienes cuenta?
      <RouterLink to="/login" class="text-accent hover:text-accent-hover font-medium">
        Inicia sesión
      </RouterLink>
    </p>
  </AuthLayout>
</template>
