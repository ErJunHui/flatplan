"use client";

import { usePlanner } from "@/store/usePlanner";
import { fmt, fmtK } from "@/lib/finance";
import { FT_INFO, type ScoredTown } from "@/lib/towns";

export function RankList({
  scored,
  effBudget,
}: {
  scored: ScoredTown[];
  effBudget: number;
}) {
  const { inp, compare, toggleCompare, openTx } = usePlanner();
  const fti = FT_INFO[inp.flatType];

  return (
    <div className="relative" style={{ height: scored.length * 100 }}>
      {scored.map((t) => {
        const affordable = t.price <= effBudget;
        const cmpOn = compare.includes(t.name);
        const score = Math.round(t.raw * 100);
        return (
          <div
            key={t.name}
            className="absolute inset-x-0 top-0 h-24 transition-transform duration-[550ms] ease-glide"
            style={{ transform: `translateY(${t.rank * 100}px)` }}
          >
            <div
              title="View recent actual sales"
              onClick={() => openTx(t.name)}
              className="flex h-[86px] cursor-pointer items-center gap-4 rounded-xl border border-card-border bg-card px-[18px] py-3.5 transition-[border-color,box-shadow] hover:border-sand hover:shadow-lift"
            >
              <div className="w-[34px] text-center font-serif text-[26px] text-sand">
                {t.rank + 1}
              </div>
              <div className="w-[210px] min-w-[150px]">
                <div className="flex items-center gap-[7px]">
                  <span className="text-[16px] font-bold">{t.name}</span>
                  {affordable && (
                    <span
                      title="Within your buying power"
                      className="inline-block h-2 w-2 rounded-full bg-green"
                    />
                  )}
                </div>
                <div className="text-[12px] text-muted">
                  {t.region} · ~{t.commute} min to town
                </div>
              </div>
              <div className="w-[120px]">
                <div
                  className={`text-[16px] font-semibold ${affordable ? "text-ink" : "text-red"}`}
                >
                  {fmtK(t.price)}
                </div>
                <div className="text-[11px] text-muted">median {fti.label}</div>
                <div className="text-[11px] text-faint">
                  ~{fmt(t.psm)}/sqm
                </div>
              </div>
              <div className="min-w-[140px] flex-1">
                <div className="h-2 overflow-hidden rounded-[4px] bg-hairline">
                  <div
                    className="h-full rounded-[4px] bg-accent transition-[width] duration-[550ms] ease-glide"
                    style={{ width: `${score}%` }}
                  />
                </div>
                <div className="mt-1.5 text-[12px] text-muted">{t.note}</div>
              </div>
              <div className="w-[72px] text-right">
                <div className="font-serif text-[28px] leading-none">{score}</div>
                <div className="mt-[5px] text-[10px] uppercase tracking-[0.08em] text-faint">
                  sales ›
                </div>
              </div>
              <button
                title="Add to side-by-side comparison"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCompare(t.name);
                }}
                className={`h-8 w-8 shrink-0 cursor-pointer rounded-full border text-[15px] font-bold leading-none ${
                  cmpOn
                    ? "border-accent bg-accent text-white"
                    : "border-input-border bg-white text-faint"
                }`}
              >
                {cmpOn ? "✓" : "+"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
