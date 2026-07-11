"use client";

import { Kicker } from "@/components/Kicker";
import type { TrendResult } from "@/lib/salesAnalytics";

export function TrendCard({
  loading,
  trend,
}: {
  loading: boolean;
  trend: TrendResult | null;
}) {
  const ready = !loading && !!trend?.ready;
  const thin = !loading && !!trend && !trend.ready;
  return (
    <div className="mt-3.5 rounded-xl border border-card-border bg-card px-[18px] py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Kicker>Price trend — last 3 years</Kicker>
        {ready && (
          <div
            className="text-[14px] font-bold"
            style={{ color: trend.changeColor }}
          >
            {trend.changeFmt}
          </div>
        )}
      </div>
      {loading && (
        <div className="mt-2.5 text-[13px] text-muted">
          Loading 3 years of transactions…
        </div>
      )}
      {ready && (
        <>
          <svg viewBox="0 0 400 132" className="mt-2.5 block h-auto w-full">
            {trend.yTicks.map((t) => (
              <line
                key={t.label}
                x1="6"
                x2="394"
                y1={t.y}
                y2={t.y}
                stroke="var(--color-hairline)"
                strokeWidth="1"
              />
            ))}
            <line x1="6" x2="394" y1="114" y2="114" stroke="var(--color-rule)" strokeWidth="1" />
            <path d={trend.area} fill="#C8402F18" />
            <polyline
              points={trend.pts}
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {trend.yTicks.map((t) => (
              <text
                key={t.label}
                x="6"
                y={t.y - 4}
                fontSize="10"
                fill="var(--color-faint)"
                stroke="var(--color-card)"
                strokeWidth="3"
                style={{ fontVariantNumeric: "tabular-nums", paintOrder: "stroke" }}
              >
                {t.label}
              </text>
            ))}
            {trend.xTicks.map((t) => (
              <g key={t.label}>
                <line
                  x1={t.x}
                  x2={t.x}
                  y1="114"
                  y2="118"
                  stroke="var(--color-rule)"
                  strokeWidth="1"
                />
                <text x={t.x} y="129" fontSize="10" fill="var(--color-faint)" textAnchor="middle">
                  {t.label}
                </text>
              </g>
            ))}
            <text x="6" y="129" fontSize="10" fill="var(--color-faint)">
              {trend.fromLabel}
            </text>
            <text x="394" y="129" fontSize="10" fill="var(--color-faint)" textAnchor="end">
              {trend.toLabel}
            </text>
          </svg>
          <div className="mt-1 text-center text-[11px] text-faint">
            monthly medians, 3-mo smoothed
          </div>
        </>
      )}
      {thin && (
        <div className="mt-2.5 text-[13px] text-muted">
          Not enough transactions in this town for a reliable trend line.
        </div>
      )}
    </div>
  );
}
