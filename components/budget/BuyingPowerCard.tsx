"use client";

import { Kicker } from "@/components/Kicker";
import { usePlanner } from "@/store/usePlanner";
import { fmt, fmtK, type BudgetResult } from "@/lib/finance";

const toggleCls = (on: boolean) =>
  `cursor-pointer rounded-lg border px-3.5 py-2 text-[13px] font-semibold ${
    on ? "border-accent bg-accent text-white" : "border-input-border bg-white text-body"
  }`;

export function BuyingPowerCard({
  budget,
  effBudget,
}: {
  budget: BudgetResult;
  effBudget: number;
}) {
  const { inp, budgetMode, customBudget, setBudgetMode, setCustomBudget } = usePlanner();

  // Prototype behavior: CPF/cash segments show the full balances, not amounts used.
  const total = budget.loanUsed + budget.funds || 1;
  const pct = (x: number) => Math.max(0, Math.min(100, (x / total) * 100)).toFixed(1);
  const segments: [string, string, number][] = [
    ["Loan", "bg-ink", budget.loanUsed],
    ["CPF OA", "bg-faint", inp.cpf],
    ["Cash", "bg-cash-bar", inp.cash],
    ["Grants", "bg-accent", budget.grants],
  ];

  return (
    <div className="rounded-xl border border-card-border bg-card p-[26px]">
      <Kicker>Your estimated buying power</Kicker>
      <div className="mt-2 flex flex-wrap items-baseline gap-4">
        <span className="font-serif text-[64px] leading-none text-accent">
          {fmtK(budget.maxP)}
        </span>
        <span className="text-sm text-muted">
          max purchase price on the better route (
          {budget.hdbIsBetter ? "HDB loan" : "bank loan"})
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <span className="text-[13px] font-semibold">Plan against:</span>
        <button onClick={() => setBudgetMode("auto")} className={toggleCls(budgetMode === "auto")}>
          My buying power
        </button>
        <button onClick={() => setBudgetMode("custom")} className={toggleCls(budgetMode === "custom")}>
          Custom cap
        </button>
        {budgetMode === "custom" && (
          <input
            type="number"
            step={25000}
            value={customBudget}
            onChange={(e) => setCustomBudget(parseFloat(e.target.value) || 0)}
            className="w-[140px] rounded-lg border border-input-border bg-white px-3 py-2 text-sm"
          />
        )}
        <span className="text-xs text-muted">
          drives the affordability dots, sale colors &amp; shortlist checks ({fmtK(effBudget)})
        </span>
      </div>

      <div className="mt-[22px]">
        <div className="flex h-[34px] overflow-hidden rounded-lg border border-card-border">
          {segments.map(([label, bg, value]) => (
            <div
              key={label}
              className={`${bg} transition-[width] duration-600 ease-glide`}
              style={{ width: `${pct(value)}%` }}
            />
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-[18px] text-xs text-muted">
          {segments.map(([label, bg, value]) => (
            <span key={label}>
              <span className={`mr-[5px] inline-block h-[9px] w-[9px] rounded-[2px] ${bg}`} />
              {label} {label === "Grants" ? fmt(value) : fmtK(value)}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-6 border-t border-hairline pt-[18px]">
        <div>
          <div className="text-xs text-muted">Buyer&apos;s stamp duty</div>
          <div className="text-lg font-semibold">{fmt(budget.bsdAtMax)}</div>
        </div>
        <div>
          <div className="text-xs text-muted">Est. legal + valuation fees</div>
          <div className="text-lg font-semibold">~$3,300</div>
        </div>
        <div>
          <div className="text-xs text-muted">Monthly repayment at max</div>
          <div className="text-lg font-semibold">{fmt(budget.pmtAtMax)}/mo</div>
        </div>
      </div>
    </div>
  );
}
