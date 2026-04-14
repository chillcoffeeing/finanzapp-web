import Decimal from 'decimal.js';

export interface CompoundInputs {
  principal: string;          // Capital inicial
  monthlyContribution: string; // Aporte mensual
  annualRate: string;          // Tasa anual nominal en % (ej. "8" = 8%)
  years: string;               // Plazo en años
  compoundsPerYear: number;    // 1, 2, 4, 12, 365
}

export interface CompoundResult {
  finalBalance: Decimal;
  totalContributed: Decimal;
  totalInterest: Decimal;
  schedule: Array<{
    year: number;
    balance: Decimal;
    contributed: Decimal;
    interest: Decimal;
  }>;
}

/**
 * Compound interest with periodic contributions.
 * Uses the per-period closed-form so the schedule is exact at year boundaries.
 *   FV = P (1+i)^n + PMT * ((1+i)^n - 1) / i
 * where i = annualRate / compoundsPerYear, n = compounds * years.
 * Monthly contribution is converted to per-period contribution by multiplying
 * by 12 / compoundsPerYear (so total contribution per year stays consistent).
 */
export const computeCompoundInterest = (input: CompoundInputs): CompoundResult => {
  const P = new Decimal(input.principal || 0);
  const monthlyPmt = new Decimal(input.monthlyContribution || 0);
  const rate = new Decimal(input.annualRate || 0).div(100);
  const years = Math.max(0, Math.floor(Number(input.years) || 0));
  const c = Math.max(1, input.compoundsPerYear);

  // Per-period rate and per-period contribution
  const i = rate.div(c);
  const pmtPerPeriod = monthlyPmt.times(12).div(c);

  const schedule: CompoundResult['schedule'] = [];
  let balance = P;
  let contributed = P;

  schedule.push({
    year: 0,
    balance: new Decimal(balance),
    contributed: new Decimal(contributed),
    interest: new Decimal(0),
  });

  for (let y = 1; y <= years; y++) {
    // Advance c periods within this year
    for (let k = 0; k < c; k++) {
      balance = balance.times(i.plus(1)).plus(pmtPerPeriod);
      contributed = contributed.plus(pmtPerPeriod);
    }
    schedule.push({
      year: y,
      balance: new Decimal(balance),
      contributed: new Decimal(contributed),
      interest: balance.minus(contributed),
    });
  }

  return {
    finalBalance: balance,
    totalContributed: contributed,
    totalInterest: balance.minus(contributed),
    schedule,
  };
};
