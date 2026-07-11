// All money math for Flatplan, ported exactly from the prototype's logic class
// (bottom of `HDB Resale Planner.dc.html`). Pure functions only — unit-tested
// in finance.test.ts before any UI consumes them. Figures are indicative of the
// mid-2026 resale market; confirm via HFE.

export type FlatType = '4' | '5' | 'EA' | 'EM' | 'J';
export type Parents = 'none' | 'near' | 'with';

export interface PlannerInputs {
  income: number; // gross monthly household income
  debts: number; // other monthly debt obligations
  cash: number;
  cpf: number; // CPF OA balance
  flatType: FlatType;
  parents: Parents;
  tenure: number; // desired loan tenure in years
  bankRate: number; // bank interest rate %/yr
}

/** Legal/conveyancing + misc fees assumed at purchase. */
export const CONVEYANCING_FEES = 3300;
/** Loan-to-value limit (HDB and bank). */
export const LTV = 0.75;
/** CPF OA interest rate used for accrued-interest projections. */
export const CPF_RATE = 0.025;

export function fmt(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-SG');
}

export function fmtK(n: number): string {
  if (n >= 1000000) return '$' + (n / 1000000).toFixed(2) + 'M';
  return '$' + Math.round(n / 1000) + 'k';
}

/** Indicative EHG (couples, first-timer, resale) income tiers — confirm via HFE. */
export function ehg(income: number): number {
  if (income <= 1500) return 120000;
  const tiers: [number, number][] = [
    [2000, 110000], [2500, 100000], [3000, 90000], [3500, 85000],
    [4000, 80000], [4500, 75000], [5000, 70000], [5500, 65000],
    [6000, 60000], [6500, 55000], [7000, 50000], [7500, 45000],
    [8000, 40000], [8500, 35000], [9000, 30000],
  ];
  for (const [cap, amt] of tiers) if (income <= cap) return amt;
  return 0;
}

/** CPF Housing (Family) Grant: $80k for 4-room or smaller, $50k bigger, income ≤ $14k. */
export function familyGrant(income: number, flatType: FlatType): number {
  return income > 14000 ? 0 : flatType === '4' ? 80000 : 50000;
}

/** Proximity Housing Grant: $30k living with parents, $20k within 4km. */
export function phg(parents: Parents): number {
  return parents === 'with' ? 30000 : parents === 'near' ? 20000 : 0;
}

/** Buyer's stamp duty (residential bands). */
export function bsd(p: number): number {
  let d = 0;
  let rem = p;
  const bands: [number, number][] = [
    [180000, 0.01], [180000, 0.02], [640000, 0.03],
    [500000, 0.04], [1500000, 0.05], [Infinity, 0.06],
  ];
  for (const [w, r] of bands) {
    const a = Math.min(rem, w);
    d += a * r;
    rem -= a;
    if (rem <= 0) break;
  }
  return d;
}

/** Largest loan a monthly payment can service at the given rate and tenure. */
export function loanMax(pmt: number, ratePct: number, years: number): number {
  const r = ratePct / 100 / 12;
  const n = years * 12;
  if (pmt <= 0) return 0;
  return (pmt * (1 - Math.pow(1 + r, -n))) / r;
}

/** Monthly payment that amortises a loan at the given rate and tenure. */
export function pmtFor(loan: number, ratePct: number, years: number): number {
  const r = ratePct / 100 / 12;
  const n = years * 12;
  return (loan * r) / (1 - Math.pow(1 + r, -n));
}

/**
 * Max purchase price given a loan ceiling and available funds:
 * p = min(funds-after-costs / (1 − ltv), loanCeil + funds-after-costs),
 * iterated 4 rounds because BSD depends on p.
 */
export function maxPrice(loanCeil: number, funds: number, ltv: number): number {
  let p = 800000;
  for (let i = 0; i < 4; i++) {
    const equity = Math.max(0, funds - bsd(p) - CONVEYANCING_FEES);
    p = Math.min(equity / (1 - ltv), loanCeil + equity);
  }
  return Math.max(0, p);
}

export interface BudgetResult {
  ehg: number;
  familyGrant: number;
  phg: number;
  grants: number;
  msrPmt: number;
  tdsrPmt: number;
  pmtCap: number;
  funds: number;
  hdbYears: number;
  bankYears: number;
  hdbEligible: boolean;
  hdbLoanCeil: number;
  bankStress: number;
  bankLoanCeil: number;
  hdbMax: number;
  bankMax: number;
  hdbIsBetter: boolean;
  maxP: number;
  betterYears: number;
  betterRate: number;
  loanUsed: number;
  pmtAtMax: number;
  bsdAtMax: number;
}

/** Grants → payment cap (MSR/TDSR) → loan ceilings → max price, both routes. */
export function computeBudget(inp: PlannerInputs): BudgetResult {
  const ehgAmt = ehg(inp.income);
  const familyAmt = familyGrant(inp.income, inp.flatType);
  const phgAmt = phg(inp.parents);
  const grants = ehgAmt + familyAmt + phgAmt;

  const msrPmt = 0.3 * inp.income;
  const tdsrPmt = Math.max(0, 0.55 * inp.income - inp.debts);
  const pmtCap = Math.min(msrPmt, tdsrPmt);
  const funds = inp.cash + inp.cpf + grants;

  const hdbYears = Math.min(inp.tenure, 25);
  const bankYears = Math.min(inp.tenure, 30);
  const hdbEligible = inp.income <= 14000;
  const hdbLoanCeil = hdbEligible ? loanMax(pmtCap, 2.6, hdbYears) : 0;
  const bankStress = Math.max(inp.bankRate, 4.0); // banks stress-test ~4%
  const bankLoanCeil = loanMax(pmtCap, bankStress, bankYears);

  const hdbMax = maxPrice(hdbLoanCeil, funds, LTV);
  const bankMax = maxPrice(bankLoanCeil, funds, LTV);
  const hdbIsBetter = hdbMax >= bankMax;
  const maxP = Math.max(hdbMax, bankMax);
  const betterYears = hdbIsBetter ? hdbYears : bankYears;
  const betterRate = hdbIsBetter ? 2.6 : inp.bankRate;
  const loanUsed = Math.min(LTV * maxP, hdbIsBetter ? hdbLoanCeil : bankLoanCeil);
  const pmtAtMax = pmtFor(loanUsed, betterRate, betterYears);
  const bsdAtMax = bsd(maxP);

  return {
    ehg: ehgAmt, familyGrant: familyAmt, phg: phgAmt, grants,
    msrPmt, tdsrPmt, pmtCap, funds,
    hdbYears, bankYears, hdbEligible, hdbLoanCeil, bankStress, bankLoanCeil,
    hdbMax, bankMax, hdbIsBetter, maxP, betterYears, betterRate,
    loanUsed, pmtAtMax, bsdAtMax,
  };
}

export interface CpfProjectionInputs {
  cpfLump: number; // CPF OA used at purchase + grants
  years: number; // sell after N years
  pmt: number; // monthly instalment
  payYears: number; // loan tenure (instalments stop after this)
  payFromCpf: boolean;
}

export interface CpfProjectionResult {
  cpfLump: number;
  instTotal: number; // principal of CPF-paid instalments
  cpfRefund: number; // total owed back to CPF on sale
  cpfAccrued: number; // the accrued-interest portion
}

/** CPF accrued interest: 2.5% compounded on the lump + FV of CPF-paid instalments. */
export function cpfProjection(o: CpfProjectionInputs): CpfProjectionResult {
  const mR = CPF_RATE / 12;
  const growLump = o.cpfLump * Math.pow(1 + CPF_RATE, o.years);
  let instTotal = 0;
  let instFV = 0;
  if (o.payFromCpf) {
    const payYrs = Math.min(o.years, o.payYears);
    const n = payYrs * 12;
    instTotal = o.pmt * n;
    instFV = o.pmt * ((Math.pow(1 + mR, n) - 1) / mR) * Math.pow(1 + CPF_RATE, Math.max(0, o.years - payYrs));
  }
  const cpfRefund = growLump + instFV;
  const cpfAccrued = cpfRefund - o.cpfLump - instTotal;
  return { cpfLump: o.cpfLump, instTotal, cpfRefund, cpfAccrued };
}

export interface CashflowInputs {
  effBudget: number; // planning cap (buying power or custom)
  loanCeil: number; // ceiling of the chosen route
  ratePct: number;
  years: number;
  flatType: FlatType;
  income: number;
}

export interface CashflowResult {
  loan: number;
  pmt: number;
  scc: number;
  utilities: number;
  tax: number; // property tax, monthly
  insurance: number; // HPS + fire
  total: number;
  oaInflow: number; // monthly CPF OA contributions, both salaries
  oaCover: number; // portion of the mortgage OA can cover
  cashOut: number;
  pctOfIncome: number;
}

/** Monthly cashflow after keys: mortgage + running costs vs income and CPF OA inflow. */
export function cashflow(o: CashflowInputs): CashflowResult {
  const loan = Math.min(LTV * o.effBudget, o.loanCeil);
  const pmt = pmtFor(loan, o.ratePct, o.years);
  const bigFlat = o.flatType === 'EA' || o.flatType === 'EM' || o.flatType === 'J';
  const scc = o.flatType === '4' ? 78 : bigFlat ? 105 : 93;
  const utilities = o.flatType === '4' ? 220 : bigFlat ? 300 : 250;
  const insurance = 45;
  const tax = o.flatType === '4' ? 8 : bigFlat ? 21 : 13;
  const total = pmt + scc + utilities + tax + insurance;
  const oaInflow = 2 * Math.min(o.income / 2, 8000) * 0.2306;
  const oaCover = Math.min(oaInflow, pmt);
  const cashOut = total - oaCover;
  const pctOfIncome = o.income > 0 ? (total / o.income) * 100 : 0;
  return { loan, pmt, scc, utilities, tax, insurance, total, oaInflow, oaCover, cashOut, pctOfIncome };
}
