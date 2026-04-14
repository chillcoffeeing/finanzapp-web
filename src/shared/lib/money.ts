import Decimal from 'decimal.js';

export type MoneyLike = string | number | Decimal;

export const money = (v: MoneyLike): Decimal => new Decimal(v.toString());

export const formatMoney = (
  v: MoneyLike,
  opts: { currency?: string; locale?: string; signed?: boolean } = {},
): string => {
  const { currency = 'USD', locale = 'es-MX', signed = false } = opts;
  const n = money(v).toNumber();
  const formatted = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(n));
  if (signed) return `${n < 0 ? '-' : '+'}${formatted}`;
  return n < 0 ? `-${formatted}` : formatted;
};

export const isNegative = (v: MoneyLike) => money(v).isNegative();
export const isPositive = (v: MoneyLike) => money(v).isPositive();
