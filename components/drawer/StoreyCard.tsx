"use client";

import { Kicker } from "@/components/Kicker";
import type { StoreyBar } from "@/lib/salesAnalytics";

export function StoreyCard({
  loading,
  bars,
  ready,
}: {
  loading: boolean;
  bars: StoreyBar[];
  ready: boolean;
}) {
  const show = !loading && ready;
  const thin = !loading && !ready;
  return (
    <div className="mt-3.5 rounded-xl border border-card-border bg-card px-[18px] py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Kicker>Price by storey</Kicker>
        <div className="text-[12px] text-faint">vs all storeys, $/sqm</div>
      </div>
      {loading && (
        <div className="mt-2.5 text-[13px] text-muted">
          Analysing 3 years of sales…
        </div>
      )}
      {show && (
        <>
          <div className="mt-3 flex flex-col gap-[7px]">
            {bars.map((b) => (
              <div
                key={b.label}
                className="grid grid-cols-[70px_1fr_150px] items-center gap-2.5"
              >
                <div className="text-[12px] font-semibold text-body">
                  {b.label}
                </div>
                <div className="h-3.5 overflow-hidden rounded-[4px] bg-hairline">
                  <div
                    className="h-full rounded-[4px] bg-faint transition-[width] duration-500 ease-glide"
                    style={{ width: `${b.pct}%` }}
                  />
                </div>
                <div className="whitespace-nowrap text-right text-[12px]">
                  <strong>{b.priceFmt}</strong>{" "}
                  <span className="font-bold" style={{ color: b.deltaColor }}>
                    {b.delta}
                  </span>{" "}
                  <span className="text-faint">· {b.n}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2.5 text-[12px] leading-[1.55] text-muted">
            Median sale price per storey band over 3 years. The % is that
            band&apos;s $/sqm premium or discount vs the town&apos;s overall
            median.
          </div>
        </>
      )}
      {thin && (
        <div className="mt-2.5 text-[13px] text-muted">
          Not enough sales across storey bands here for a breakdown.
        </div>
      )}
    </div>
  );
}
