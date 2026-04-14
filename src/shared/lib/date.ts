import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

export const fmtDate = (iso: string, pattern = "d 'de' MMM, yyyy"): string =>
  format(parseISO(iso), pattern, { locale: es });

export const fmtRelative = (iso: string): string =>
  formatDistanceToNow(parseISO(iso), { addSuffix: true, locale: es });
