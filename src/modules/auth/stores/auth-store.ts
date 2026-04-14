import { defineStore } from 'pinia';
import { ref } from 'vue';
import { HttpAuthService, type AuthUser } from '../services/auth-service';
import { http } from '@/shared/lib/http';
import { tokenStorage } from '@/shared/lib/token-storage';

const service = new HttpAuthService(http);

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const setSession = (token: string, u: AuthUser) => {
    tokenStorage.set(token);
    user.value = u;
  };

  const login = async (email: string, password: string) => {
    loading.value = true;
    error.value = null;
    try {
      const r = await service.login(email, password);
      setSession(r.token, r.user);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: { message?: string } } } };
      error.value = err.response?.data?.error?.message ?? 'Login failed';
      throw e;
    } finally {
      loading.value = false;
    }
  };

  const register = async (email: string, name: string, password: string) => {
    loading.value = true;
    error.value = null;
    try {
      const r = await service.register(email, name, password);
      setSession(r.token, r.user);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: { message?: string } } } };
      error.value = err.response?.data?.error?.message ?? 'Register failed';
      throw e;
    } finally {
      loading.value = false;
    }
  };

  const loadMe = async () => {
    if (!tokenStorage.get()) return;
    try {
      user.value = await service.me();
    } catch {
      tokenStorage.clear();
      user.value = null;
    }
  };

  const logout = () => {
    tokenStorage.clear();
    user.value = null;
    location.replace('/login');
  };

  const isAuthenticated = () => !!tokenStorage.get();

  const forgotPassword = async (email: string) => {
    loading.value = true;
    error.value = null;
    try {
      const r = await service.forgotPassword(email);
      return r;
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: { message?: string } } } };
      error.value = err.response?.data?.error?.message ?? 'Error al enviar el correo';
      throw e;
    } finally {
      loading.value = false;
    }
  };

  const resetPassword = async (token: string, password: string) => {
    loading.value = true;
    error.value = null;
    try {
      const r = await service.resetPassword(token, password);
      return r;
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: { message?: string } } } };
      error.value = err.response?.data?.error?.message ?? 'No se pudo restablecer la contraseña';
      throw e;
    } finally {
      loading.value = false;
    }
  };

  return {
    user,
    loading,
    error,
    login,
    register,
    loadMe,
    logout,
    isAuthenticated,
    forgotPassword,
    resetPassword,
  };
});
