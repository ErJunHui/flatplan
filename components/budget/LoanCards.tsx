"use client";

import { fmt, fmtK, pmtFor, LTV, type BudgetResult } from "@/lib/finance";

function HigherCeilingPill() {
  return (
    <div className="absolute -top-2.5 right-3.5 rounded-[20px] bg-accent px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-white">
      Higher ceiling
    </div>
  );
}

export function LoanCards({
  budget,
  bankRate,
}: {
  budget: BudgetResult;
  bankRate: number;
}) {
  const hdbWins = budget.hdbIsBetter && budget.hdbEligible;
  const hdbPmt = budget.hdbEligible
    ? fmt(pmtFor(Math.min(LTV * budget.hdbMax, budget.hdbLoanCeil), 2.6, budget.hdbYears))
    : "— (income > $14k)";
  const bankPmt = fmt(
    pmtFor(Math.min(LTV * budget.bankMax, budget.bankLoanCeil), bankRate, budget.bankYears),
  );

  return (
    <div className="grid grid-cols-2 gap-4">
      <div
        className={`relative rounded-xl border bg-card p-[22px] ${hdbWins ? "border-accent" : "border-card-border"}`}
      >
        {hdbWins && <HigherCeilingPill />}
        <div className="text-[15px] font-bold">HDB loan</div>
        <div className="mt-0.5 text-[13px] text-muted">
          2.6% concessionary · max 25 yrs · LTV 75%
        </div>
        <div className="mt-3.5 font-serif text-[34px]">
          {budget.hdbEligible ? fmtK(budget.hdbMax) : "Not eligible"}
        </div>
        <div className="text-xs text-muted">max price · repay {hdbPmt}/mo</div>
        <ul className="mt-3.5 list-disc pl-[18px] text-[13px] leading-[1.6] text-body">
          <li>Downpayment fully payable with CPF</li>
          <li>Rate stable for decades; can refinance to bank later</li>
          <li>Income ceiling $14,000/mo applies</li>
        </ul>
      </div>

      <div
        className={`relative rounded-xl border bg-card p-[22px] ${!budget.hdbIsBetter ? "border-accent" : "border-card-border"}`}
      >
        {!budget.hdbIsBetter && <HigherCeilingPill />}
        <div className="text-[15px] font-bold">Bank loan</div>
        <div className="mt-0.5 text-[13px] text-muted">
          {bankRate.toFixed(2)}% assumed · max 30 yrs · LTV 75%
        </div>
        <div className="mt-3.5 font-serif text-[34px]">{fmtK(budget.bankMax)}</div>
        <div className="text-xs text-muted">max price · repay {bankPmt}/mo</div>
        <ul className="mt-3.5 list-disc pl-[18px] text-[13px] leading-[1.6] text-body">
          <li>Min 5% of price in cash ({fmtK(0.05 * budget.bankMax)})</li>
          <li>Rates float after lock-in — stress-test at 4%+</li>
          <li>No income ceiling; cannot switch to HDB loan later</li>
        </ul>
      </div>
    </div>
  );
}
