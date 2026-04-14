import { onMounted, onUnmounted, ref } from 'vue';

export interface ChartTheme {
  fg: string;
  fgMuted: string;
  fgSubtle: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  borderStrong: string;
  accent: string;
  income: string;
  expense: string;
  warning: string;
  info: string;
  /** Distinct palette derived from primitives; safe across themes. */
  palette: string[];
}

const readVar = (name: string, fallback = '#888'): string => {
  if (typeof window === 'undefined') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
};

const buildTheme = (): ChartTheme => {
  const accent = readVar('--s-accent');
  const income = readVar('--s-income');
  const expense = readVar('--s-expense');
  const warning = readVar('--s-warning');
  const info = readVar('--s-info');

  // Derived palette — uses semantic tokens + brand primitives so it works
  // for both dark (indigo + amber/tiger/cayenne) and light (teal + thistle/red/icy/frosted).
  const palette = [
    accent,
    info,
    income,
    warning,
    expense,
    readVar('--p-medium-slate-blue', readVar('--p-frosted-blue', accent)),
    readVar('--p-indigo-velvet', readVar('--p-tropical-teal', info)),
    readVar('--p-amber-flame', readVar('--p-thistle', warning)),
  ].filter(Boolean);

  return {
    fg: readVar('--s-fg'),
    fgMuted: readVar('--s-fg-muted'),
    fgSubtle: readVar('--s-fg-subtle'),
    surface: readVar('--s-surface'),
    surfaceRaised: readVar('--s-surface-raised'),
    border: readVar('--s-border'),
    borderStrong: readVar('--s-border-strong'),
    accent,
    income,
    expense,
    warning,
    info,
    palette,
  };
};

/**
 * Reactive ref that re-reads CSS custom properties whenever the
 * `data-theme` attribute on <html> changes. Charts watch this and
 * re-render with the current theme's palette.
 */
export const useChartTheme = () => {
  const theme = ref<ChartTheme>(buildTheme());

  let observer: MutationObserver | null = null;

  onMounted(() => {
    theme.value = buildTheme();
    observer = new MutationObserver(() => {
      theme.value = buildTheme();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  });

  onUnmounted(() => {
    observer?.disconnect();
    observer = null;
  });

  return theme;
};
