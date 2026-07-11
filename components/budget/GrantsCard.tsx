"use client";

import { Kicker } from "@/components/Kicker";
import { fmt, type BudgetResult } from "@/lib/finance";

export function GrantsCard({ budget }: { budget: BudgetResult }) {
  const rows: [string, number][] = [
    ["Enhanced Housing Grant (EHG)", budget.ehg],
    ["CPF Family Grant", budget.familyGrant],
    ["Proximity Housing Grant", budget.phg],
  ];

  return (
    <div className="rounded-xl bg-ink p-[22px] text-dark-text">
      <Kicker dark className="mb-3">
        Grants you likely qualify for
      </Kicker>
      {rows.map(([label, amount]) => (
        <div
          key={label}
          className="flex justify-between border-b border-dark-divider py-2 text-sm"
        >
          <span>{label}</span>
          <span className="font-semibold">{fmt(amount)}</span>
        </div>
      ))}
      <div className="flex items-baseline justify-between pt-3.5">
        <span className="text-sm">Total grants</span>
        <span className="font-serif text-[32px] text-accent">{fmt(budget.grants)}</span>
      </div>
      <div className="mt-2.5 text-xs leading-[1.5] text-dark-muted">
        EHG is income-tiered (avg over 12 months). Grants are credited to CPF
        and count toward your downpayment. Indicative — confirm via your HFE
        letter.
      </div>
    </div>
  );
}
