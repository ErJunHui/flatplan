import { describe, expect, test } from 'vitest';
import {
  bsd,
  cashflow,
  computeBudget,
  cpfProjection,
  ehg,
  familyGrant,
  fmt,
  fmtK,
  loanMax,
  maxPrice,
  phg,
  pmtFor,
  CONVEYANCING_FEES,
  LTV,
  type PlannerInputs,
} from './finance';

/** Independent check: amortise a loan month by month at the given payment. */
function amortise(loan: number, pmt: number, ratePct: number, months: number): number {
  const r = ratePct / 100 / 12;
  let bal = loan;
  for (let i = 0; i < months; i++) bal = bal * (1 + r) - pmt;
  return bal;
}

/** Independent check: future value of a monthly contribution stream at 2.5%/yr. */
function accumulate(pmt: number, months: number): number {
  const r = 0.025 / 12;
  let bal = 0;
  for (let i = 0; i < months; i++) bal = bal * (1 + r) + pmt;
  return bal;
}

const baseInputs: PlannerInputs = {
  income: 9000,
  debts: 500,
  cash: 60000,
  cpf: 120000,
  flatType: '4',
  parents: 'none',
  tenure: 25,
  bankRate: 2.9,
};

describe('ehg', () => {
  test('bottom tier: ≤$1,500 gets the full $120k', () => {
    expect(ehg(0)).toBe(120000);
    expect(ehg(1500)).toBe(120000);
  });

  test('steps down through the income bands', () => {
    expect(ehg(1501)).toBe(110000);
    expect(ehg(2000)).toBe(110000);
    expect(ehg(2001)).toBe(100000);
    expect(ehg(4500)).toBe(75000);
    expect(ehg(6000)).toBe(60000);
    expect(ehg(8500)).toBe(35000);
    expect(ehg(9000)).toBe(30000);
  });

  test('nothing above $9,000', () => {
    expect(ehg(9001)).toBe(0);
    expect(ehg(14000)).toBe(0);
  });
});

describe('familyGrant', () => {
  test('$80k for 4-room or smaller, $50k for bigger, income ≤ $14k', () => {
    expect(familyGrant(14000, '4')).toBe(80000);
    expect(familyGrant(14000, '5')).toBe(50000);
    expect(familyGrant(14000, 'EA')).toBe(50000);
    expect(familyGrant(14000, 'EM')).toBe(50000);
    expect(familyGrant(14000, 'J')).toBe(50000);
  });

  test('nothing above $14k income', () => {
    expect(familyGrant(14001, '4')).toBe(0);
    expect(familyGrant(20000, '5')).toBe(0);
  });
});

describe('phg', () => {
  test('$30k living with parents, $20k near, $0 otherwise', () => {
    expect(phg('with')).toBe(30000);
    expect(phg('near')).toBe(20000);
    expect(phg('none')).toBe(0);
  });
});

describe('bsd', () => {
  // Bands: 1% first $180k, 2% next $180k, 3% next $640k, 4% next $500k,
  // 5% next $1.5M, 6% above — expectations summed by hand.
  test('band boundaries', () => {
    expect(bsd(0)).toBe(0);
    expect(bsd(100000)).toBe(1000);
    expect(bsd(180000)).toBe(1800);
    expect(bsd(360000)).toBe(5400);
    expect(bsd(1000000)).toBe(24600);
    expect(bsd(1500000)).toBe(44600);
    expect(bsd(3000000)).toBe(119600);
  });

  test('mid-band values', () => {
    expect(bsd(500000)).toBe(9600); // 5400 + 140k × 3%
    expect(bsd(800000)).toBe(18600); // 5400 + 440k × 3%
    expect(bsd(4000000)).toBe(179600); // 119600 + 1M × 6%
  });
});

describe('pmtFor / loanMax', () => {
  test('pmtFor exactly amortises the loan to zero', () => {
    const pmt = pmtFor(500000, 2.6, 25);
    expect(Math.abs(amortise(500000, pmt, 2.6, 300))).toBeLessThan(0.01);
  });

  test('pmtFor known value: $500k at 2.6% over 25y ≈ $2,268.5/mo', () => {
    expect(Math.abs(pmtFor(500000, 2.6, 25) - 2268.5)).toBeLessThan(1);
  });

  test('loanMax is the inverse of pmtFor', () => {
    const loan = loanMax(2700, 2.6, 25);
    expect(pmtFor(loan, 2.6, 25)).toBeCloseTo(2700, 6);
    expect(loanMax(pmtFor(400000, 4.0, 30), 4.0, 30)).toBeCloseTo(400000, 4);
  });

  test('loanMax of a non-positive payment is 0', () => {
    expect(loanMax(0, 2.6, 25)).toBe(0);
    expect(loanMax(-100, 2.6, 25)).toBe(0);
  });
});

describe('maxPrice', () => {
  test('loan-bound case converges: ceil $600k, funds $290k → ~$866,116', () => {
    // Fixpoint of p = loanCeil + (funds − bsd(p) − fees), worked by hand.
    expect(Math.abs(maxPrice(600000, 290000, 0.75) - 866116)).toBeLessThan(5);
  });

  test('LTV-bound case: huge ceiling, funds $290k → ~$1,041,724', () => {
    // Fixpoint of p = (funds − bsd(p) − fees) / 0.25, worked by hand;
    // 4 iterations land within ~$150 of it.
    expect(Math.abs(maxPrice(2000000, 290000, 0.75) - 1041724)).toBeLessThan(1000);
  });

  test('no funds means no flat', () => {
    expect(maxPrice(600000, 0, 0.75)).toBe(0);
  });

  test('result satisfies the documented equation', () => {
    const p = maxPrice(500000, 250000, LTV);
    const equity = Math.max(0, 250000 - bsd(p) - CONVEYANCING_FEES);
    const expected = Math.min(equity / (1 - LTV), 500000 + equity);
    expect(Math.abs(p - expected)).toBeLessThan(2500);
  });
});

describe('computeBudget', () => {
  test('grants stack: EHG + Family Grant + PHG', () => {
    const b = computeBudget({ ...baseInputs, parents: 'near' });
    expect(b.ehg).toBe(30000);
    expect(b.familyGrant).toBe(80000);
    expect(b.phg).toBe(20000);
    expect(b.grants).toBe(130000);
  });

  test('payment cap is min(MSR 30%, TDSR 55% − debts)', () => {
    const b = computeBudget(baseInputs);
    expect(b.msrPmt).toBe(2700);
    expect(b.tdsrPmt).toBe(4450); // 0.55 × 9000 − 500
    expect(b.pmtCap).toBe(2700);

    const debtHeavy = computeBudget({ ...baseInputs, debts: 3000 });
    expect(debtHeavy.pmtCap).toBe(1950); // TDSR binds: 4950 − 3000
  });

  test('TDSR payment never goes negative', () => {
    const b = computeBudget({ ...baseInputs, debts: 10000 });
    expect(b.tdsrPmt).toBe(0);
    expect(b.pmtCap).toBe(0);
  });

  test('funds = cash + CPF + grants', () => {
    const b = computeBudget(baseInputs);
    expect(b.funds).toBe(60000 + 120000 + 30000 + 80000);
  });

  test('HDB route wins at $9k income (2.6% beats 4% stress)', () => {
    const b = computeBudget(baseInputs);
    expect(b.hdbEligible).toBe(true);
    expect(b.hdbLoanCeil).toBeCloseTo(loanMax(2700, 2.6, 25), 6);
    expect(b.bankLoanCeil).toBeCloseTo(loanMax(2700, 4.0, 25), 6); // stressed to 4%
    expect(b.hdbIsBetter).toBe(true);
    expect(b.betterRate).toBe(2.6);
    expect(b.betterYears).toBe(25);
    expect(b.maxP).toBeCloseTo(maxPrice(b.hdbLoanCeil, b.funds, LTV), 6);
  });

  test('above $14k income only the bank route exists', () => {
    const b = computeBudget({ ...baseInputs, income: 15000, tenure: 30, bankRate: 4.5 });
    expect(b.hdbEligible).toBe(false);
    expect(b.hdbLoanCeil).toBe(0);
    expect(b.hdbIsBetter).toBe(false);
    expect(b.betterRate).toBe(4.5); // repayment uses the input rate, not the stress rate
    expect(b.betterYears).toBe(30);
    expect(b.bankLoanCeil).toBeCloseTo(loanMax(0.3 * 15000, 4.5, 30), 6);
    expect(b.familyGrant).toBe(0);
    expect(b.ehg).toBe(0);
  });

  test('tenure caps: HDB ≤25y, bank ≤30y', () => {
    const b = computeBudget({ ...baseInputs, tenure: 30 });
    expect(b.hdbYears).toBe(25);
    expect(b.bankYears).toBe(30);
  });

  test('loan used is min(75% of max price, chosen ceiling)', () => {
    const b = computeBudget(baseInputs);
    expect(b.loanUsed).toBeCloseTo(Math.min(0.75 * b.maxP, b.hdbLoanCeil), 6);
    expect(b.pmtAtMax).toBeCloseTo(pmtFor(b.loanUsed, 2.6, 25), 6);
    expect(b.bsdAtMax).toBeCloseTo(bsd(b.maxP), 6);
  });
});

describe('cpfProjection', () => {
  test('lump only: $100k grows at 2.5% compounded for 10 years', () => {
    const p = cpfProjection({ cpfLump: 100000, years: 10, pmt: 2000, payYears: 25, payFromCpf: false });
    expect(Math.abs(p.cpfRefund - 128008.45)).toBeLessThan(1);
    expect(p.instTotal).toBe(0);
    expect(Math.abs(p.cpfAccrued - 28008.45)).toBeLessThan(1);
  });

  test('CPF-paid instalments accrue like a monthly contribution stream', () => {
    const p = cpfProjection({ cpfLump: 100000, years: 10, pmt: 2000, payYears: 25, payFromCpf: true });
    expect(p.instTotal).toBe(2000 * 120);
    const expectedFV = accumulate(2000, 120);
    expect(Math.abs(p.cpfRefund - (100000 * 1.025 ** 10 + expectedFV))).toBeLessThan(0.01);
    expect(Math.abs(p.cpfAccrued - (p.cpfRefund - 100000 - 240000))).toBeLessThan(0.01);
  });

  test('selling after the loan ends: instalments stop, then keep compounding', () => {
    const p = cpfProjection({ cpfLump: 100000, years: 30, pmt: 2000, payYears: 25, payFromCpf: true });
    expect(p.instTotal).toBe(2000 * 300);
    const expectedFV = accumulate(2000, 300) * 1.025 ** 5;
    expect(Math.abs(p.cpfRefund - (100000 * 1.025 ** 30 + expectedFV))).toBeLessThan(0.01);
  });
});

describe('cashflow', () => {
  const opts = { effBudget: 800000, loanCeil: 700000, ratePct: 2.6, years: 25, income: 9000 };

  test('loan is min(75% of budget, ceiling)', () => {
    const cf = cashflow({ ...opts, flatType: '4' });
    expect(cf.loan).toBe(600000);
    expect(cf.pmt).toBeCloseTo(pmtFor(600000, 2.6, 25), 6);

    const capped = cashflow({ ...opts, loanCeil: 500000, flatType: '4' });
    expect(capped.loan).toBe(500000);
  });

  test('running costs by flat type: 4R / 5R / exec+jumbo', () => {
    const f4 = cashflow({ ...opts, flatType: '4' });
    expect([f4.scc, f4.utilities, f4.tax]).toEqual([78, 220, 8]);
    const f5 = cashflow({ ...opts, flatType: '5' });
    expect([f5.scc, f5.utilities, f5.tax]).toEqual([93, 250, 13]);
    for (const ft of ['EA', 'EM', 'J'] as const) {
      const big = cashflow({ ...opts, flatType: ft });
      expect([big.scc, big.utilities, big.tax]).toEqual([105, 300, 21]);
    }
    expect(f4.insurance).toBe(45);
    expect(f4.total).toBeCloseTo(f4.pmt + 78 + 220 + 8 + 45, 6);
  });

  test('CPF OA inflow: 23.06% of two capped salaries', () => {
    expect(cashflow({ ...opts, flatType: '4' }).oaInflow).toBeCloseTo(2 * 4500 * 0.2306, 6);
    expect(cashflow({ ...opts, income: 20000, flatType: '4' }).oaInflow).toBeCloseTo(2 * 8000 * 0.2306, 6);
  });

  test('OA covers the mortgage first; the rest is cash out', () => {
    const cf = cashflow({ ...opts, flatType: '4' });
    const cover = Math.min(cf.oaInflow, cf.pmt);
    expect(cf.oaCover).toBeCloseTo(cover, 6);
    expect(cf.cashOut).toBeCloseTo(cf.total - cover, 6);
  });

  test('% of gross income, and zero income does not divide by zero', () => {
    const cf = cashflow({ ...opts, flatType: '4' });
    expect(cf.pctOfIncome).toBeCloseTo((cf.total / 9000) * 100, 6);
    expect(cashflow({ ...opts, income: 0, flatType: '4' }).pctOfIncome).toBe(0);
  });
});

describe('formatting', () => {
  test('fmt rounds and adds thousands separators', () => {
    expect(fmt(1234567.4)).toBe('$1,234,567');
    expect(fmt(0)).toBe('$0');
  });

  test('fmtK: $k below a million, $x.xxM above', () => {
    expect(fmtK(845000)).toBe('$845k');
    expect(fmtK(1000000)).toBe('$1.00M');
    expect(fmtK(1250000)).toBe('$1.25M');
  });
});
