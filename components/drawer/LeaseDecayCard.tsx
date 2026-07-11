"use client";

import { Kicker } from "@/components/Kicker";
import type { LeaseDecayResult } from "@/lib/salesAnalytics";

export function LeaseDecayCard({
  loading,
  lease,
}: {
  loading: boolean;
  lease: LeaseDecayResult;
}) {
  const ready = !loading && lease.ready;
  const thin = !loading && !lease.ready;
  return (
    <div className="mt-3.5 rounded-xl border border-card-border bg-card px-[18px] py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Kicker>Lease decay — $/sqm by lease left</Kicker>
        <div className="text-[12px] text-faint">{lease.nLabel}</div>
      </div>
      {loading && (
        <div className="mt-2.5 text-[13px] text-muted">
          Analysing 3 years of sales…
        </div>
      )}
      {ready && (
        <>
          <div className="mt-3 flex flex-col gap-[7px]">
            {lease.bars.map((b) => (
              <div
                key={b.label}
                className="grid grid-cols-[70px_1fr_110px] items-center gap-2.5"
              >
                <div className="text-[12px] font-semibold text-body">
                  {b.label}
                </div>
                <div className="h-3.5 overflow-hidden rounded-[4px] bg-hairline">
                  <div
                    className="h-full rounded-[4px] bg-accent transition-[width] duration-500 ease-glide"
                    style={{ width: `${b.pct}%` }}
                  />
                </div>
                <div className="whitespace-nowrap text-right text-[12px]">
                  <strong>{b.psmFmt}</strong>{" "}
                  <span className="text-faint">· {b.n}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 text-[13px] leading-[1.6] text-body">
            {lease.impact}
          </div>
        </>
      )}
      {thin && (
        <div className="mt-2.5 text-[13px] text-muted">
          Not enough sales across different lease ages here to chart decay for
          this flat type.
        </div>
      )}
    </div>
  );
}
