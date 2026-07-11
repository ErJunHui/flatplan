"use client";

import { Kicker } from "@/components/Kicker";
import { fmt, fmtK, type CashflowResult } from "@/lib/finance";

export function CashflowCard({
  cf,
  effBudget,
  betterRoute,
}: {
  cf: CashflowResult;
  effBudget: number;
  betterRoute: string;
}) {
  const items: [string, number][] = [
    ["Mortgage repayment", cf.pmt],
    ["S&CC (town council)", cf.scc],
    ["Utilities (est.)", cf.utilities],
    ["Property tax (owner-occupied)", cf.tax],
    ["HPS + fire insurance (est.)", cf.insurance],
  ];
  const pct = cf.pctOfIncome;
  const pctColor = pct > 40 ? "text-red" : pct > 30 ? "text-amber" : "text-green";
  const barColor = pct > 40 ? "bg-red" : pct > 30 ? "bg-amber" : "bg-green";
  const coverPct =
    cf.pmt > 0 ? Math.min(100, (cf.oaInflow / cf.pmt) * 100).toFixed(0) + "%" : "—";

  return (
    <div className="rounded-xl border border-card-border bg-card p-[22px]">
      <Kicker>Monthly cashflow after keys</Kicker>
      <div className="mt-1 text-[13px] text-muted">
        Modelled at your {fmtK(effBudget)} planning cap, {betterRoute}.
      </div>
      <div className="mt-4 grid grid-cols-2 gap-6">
        <div>
          {items.map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between border-b border-hairline py-[7px] text-[13px]"
            >
              <span className="text-muted">{label}</span>
              <span className="font-semibold">{fmt(value)}</span>
            </div>
          ))}
          <div className="flex justify-between py-[9px] text-sm font-bold">
            <span>Total housing cost</span>
            <span>{fmt(cf.total)}</span>
          </div>
        </div>
        <div>
          <div className="rounded-[10px] bg-beige px-4 py-3.5">
            <div className="text-xs text-muted">Housing as share of gross income</div>
            <div className={`font-serif text-[34px] ${pctColor}`}>
              {pct.toFixed(0)}%
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-[4px] bg-rule">
              <div
                className={`h-full rounded-[4px] ${barColor} transition-[width] duration-500 ease-glide`}
                style={{ width: `${Math.min(100, pct * 2)}%` }}
              />
            </div>
          </div>
          <div className="mt-3 text-[13px] leading-[1.65] text-body">
            Your monthly CPF OA inflow (~{fmt(cf.oaInflow)}) covers {coverPct} of
            the mortgage — estimated{" "}
            <strong>{fmt(cf.cashOut)}/mo out of take-home cash</strong> for
            everything else.
          </div>
        </div>
      </div>
      <div className="mt-3 text-[11px] leading-[1.5] text-faint">
        Assumes both salaries at CPF rates (OA allocation ≈ 23% up to the $8k
        wage ceiling), typical S&amp;CC after rebates, and average utilities for
        the flat size. Aircon-heavy households run higher.
      </div>
    </div>
  );
}
