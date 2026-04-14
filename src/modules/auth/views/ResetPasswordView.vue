<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import {
  PhLockSimple,
  PhEye,
  PhEyeSlash,
  PhArrowsClockwise,
  PhCheckCircle,
  PhWarningCircle,
  PhArrowRight,
} from '@phosphor-icons/vue';
import AuthLayout from '@/shared/ui/templates/AuthLayout.vue';
import AppButton from '@/shared/ui/atoms/AppButton.vue';
import { useAuthStore } from '../stores/auth-store';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const token = computed(() => String(route.query.token ?? ''));

const password = ref('');
const confirm = ref('');
const showPassword = ref(false);
const done = ref(false);
const localError = ref<string | null>(null);

const passwordTooShort = computed(() => password.value.length > 0 && password.value.length < 8);
const passwordMismatch = computed(
  () => confirm.value.length > 0 && password.value !== confirm.value,
);

const submit = async () => {
  localError.value = null;
  if (password.value.length < 8) {
    localError.value = 'La contraseña debe tener al menos 8 caracteres.';
    return;
  }
  if (password.value !== confirm.value) {
    localError.value = 'Las contraseñas no coinciden.';
    return;
  }
  if (!token.value) {
    localError.value = 'Falta el token. Solicita un nuevo enlace.';
    return;
  }
  try {
    await auth.resetPassword(token.value, password.value);
    done.value = true;
  } catch {
    /* auth.error already set */
  }
};

const errorMsg = computed(() => localError.value ?? auth.error);
const goLogin = () => router.replace('/login');
</script>

<template>
  <AuthLayout>
    <template v-if="!done">
      <div class="flex flex-col gap-2 mb-8">
        <h1 class="font-display text-3xl tracking-tight">Nueva contraseña</h1>
        <p class="text-sm text-fg-muted">Elige una contraseña que no hayas usado antes.</p>
      </div>

      <form class="flex flex-col gap-4" @submit.prevent="submit">
        <div class="flex flex-col gap-1.5">
          <label for="rp-pass" class="text-xs font-medium text-fg-muted uppercase tracking-wider">
            Contraseña nueva
          </label>
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle">
              <PhLockSimple :size="18" />
            </span>
            <input
              id="rp-pass"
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
              :aria-label="showPassword ? 'Ocultar' : 'Mostrar'"
            >
              <component :is="showPassword ? PhEyeSlash : PhEye" :size="16" />
            </button>
          </div>
          <p v-if="passwordTooShort" class="text-xs text-danger">Mínimo 8 caracteres.</p>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="rp-confirm" class="text-xs font-medium text-fg-muted uppercase tracking-wider">
            Confirmar contraseña
          </label>
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle">
              <PhLockSimple :size="18" />
            </span>
            <input
              id="rp-confirm"
              v-model="confirm"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="new-password"
              required
              class="h-11 w-full rounded-control bg-surface-sunken text-fg placeholder:text-fg-subtle border hover:border-border-strong focus:border-accent pl-10 pr-3 text-sm outline-none transition-colors"
              :class="passwordMismatch ? 'border-danger' : 'border-border'"
            />
          </div>
          <p v-if="passwordMismatch" class="text-xs text-danger">No coinciden.</p>
        </div>

        <p
          v-if="errorMsg"
          class="flex items-start gap-2 text-sm text-danger bg-danger/10 border border-danger/30 rounded-control px-3 py-2"
        >
          <PhWarningCircle :size="18" class="mt-0.5 shrink-0" />
          {{ errorMsg }}
        </p>

        <AppButton type="submit" :loading="auth.loading" block size="lg">
          <PhArrowsClockwise :size="18" weight="bold" />
          Actualizar contraseña
        </AppButton>
      </form>

      <p class="mt-8 text-center text-sm text-fg-muted">
        ¿Cambiaste de opinión?
        <RouterLink to="/login" class="text-accent hover:text-accent-hover font-medium">
          Volver a iniciar sesión
        </RouterLink>
      </p>
    </template>

    <template v-else>
      <div class="flex flex-col items-center text-center gap-3 py-6">
        <div class="size-14 rounded-pill bg-success/15 text-success flex items-center justify-center">
          <PhCheckCircle :size="32" weight="duotone" />
        </div>
        <h1 class="font-display text-2xl tracking-tight mt-2">¡Contraseña actualizada!</h1>
        <p class="text-sm text-fg-muted max-w-xs">
          Ya puedes iniciar sesión con tu nueva contraseña.
        </p>
        <AppButton class="mt-4" size="lg" @click="goLogin">
          Ir al inicio de sesión <PhArrowRight :size="16" weight="bold" />
        </AppButton>
      </div>
    </template>
  </AuthLayout>
</template>
