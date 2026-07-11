"use client";

import { Kicker } from "@/components/Kicker";
import { usePlanner } from "@/store/usePlanner";
import { computeCov } from "@/lib/salesAnalytics";

export function CovHelper({ txMedianFmt, txMedian }: { txMedianFmt: string; txMedian: number }) {
  const { covAsk, setCovAsk } = usePlanner();
  const cov = computeCov(covAsk, txMedian);

  return (
    <div className="mt-3.5 rounded-xl bg-beige px-[18px] py-4">
      <Kicker>COV &amp; offer helper</Kicker>
      <div className="mt-2.5 flex flex-wrap items-end gap-3">
        <div className="min-w-[170px] flex-1">
          <label className="mb-1.5 block text-[13px] font-semibold">
            Asking price you&apos;re negotiating
          </label>
          <input
            type="number"
            step={10000}
            value={covAsk}
            onChange={(e) => setCovAsk(e.target.value)}
            placeholder="e.g. 788000"
            className="w-full rounded-lg border border-input-border bg-white px-3 py-2.5 text-[15px]"
          />
        </div>
        {cov.ready && (
          <>
            <div className="min-w-[120px]">
              <div className="text-[11px] uppercase tracking-[0.08em] text-muted">
                vs recent comps
              </div>
              <div
                className="text-[20px] font-bold"
                style={{ color: cov.deltaColor }}
              >
                {cov.deltaFmt}
              </div>
            </div>
            <div className="min-w-[140px]">
              <div className="text-[11px] uppercase tracking-[0.08em] text-muted">
                Likely COV cash
              </div>
              <div
                className="text-[20px] font-bold"
                style={{ color: cov.cashColor }}
              >
                {cov.cashFmt}
              </div>
            </div>
          </>
        )}
      </div>
      {cov.ready && (
        <div className="mt-2.5 text-[13px] leading-[1.6] text-body">
          {cov.tip}
        </div>
      )}
      <div className="mt-2 text-[11px] leading-[1.5] text-faint">
        HDB&apos;s valuation usually lands near recent comparable sales — here,
        the {txMedianFmt} live median. Anything you pay above valuation (COV)
        must be cash, on top of your downpayment. Valuation is only confirmed
        after you get the OTP, so negotiate with these comps in hand.
      </div>
    </div>
  );
}
