import { useStorage, useMediaQuery } from '@vueuse/core';
import { watchEffect } from 'vue';

export type Theme = 'dark' | 'light';

const THEME_LABELS: Record<Theme, string> = {
  dark: 'Oscuro',
  light: 'Claro',
};

export const useTheme = () => {
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const theme = useStorage<Theme>('ledgerly.theme', prefersDark.value ? 'dark' : 'light');

  // Migrate legacy values (broker, modern, dim, default, high-contrast...)
  if (theme.value !== 'dark' && theme.value !== 'light') {
    theme.value = 'dark';
  }

  watchEffect(() => {
    document.documentElement.setAttribute('data-theme', theme.value);
  });

  const toggle = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark';
  };

  return { theme, toggle, cycle: toggle, label: THEME_LABELS };
};
