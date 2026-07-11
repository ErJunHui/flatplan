"use client";

// Transactions drawer (slide-over, right) — ported from the prototype's
// drawer template. Live data via /api/resale; sales are geocoded via
// /api/geocode onto the OneMap Leaflet map (MapCard), which also feeds the
// teal nearest-MRT walk lines. Rendered through a portal: the tab panel's
// fadeUp animation leaves a transform on the wrapper, which would otherwise
// become the containing block for this fixed-position panel.

import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { Kicker } from "@/components/Kicker";
import { usePlanner } from "@/store/usePlanner";
import { computeBudget, fmtK } from "@/lib/finance";
import { addrKey } from "@/lib/datagov";
import { mrtWalkLabel } from "@/lib/stations";
import { FT_INFO, TOWNS, townPricing } from "@/lib/towns";
import { useTownStats } from "@/lib/useTownStats";
import {
  SIZE_DEFS,
  analyticsRows,
  computeLeaseDecay,
  computeStoreyBars,
  computeTrend,
  drawerStats,
  saleRowView,
  trendCutoff,
  vsIndicativeNote,
} from "@/lib/salesAnalytics";
import { TrendCard } from "./TrendCard";
import { LeaseDecayCard } from "./LeaseDecayCard";
import { StoreyCard } from "./StoreyCard";
import { CovHelper } from "./CovHelper";

// Leaflet touches `window` at import time — client-render only.
const MapCard = dynamic(() => import("./MapCard"), { ssr: false });

export function TxDrawer() {
  const {
    tx,
    trend,
    txSizeFilter,
    setTxSizeFilter,
    closeTx,
    inp,
    budgetMode,
    customBudget,
    mapBig,
  } = usePlanner();
  const { stats: townStats } = useTownStats();

  if (!tx.open) return null;

  const budget = computeBudget(inp);
  const effBudget =
    budgetMode === "custom" ? customBudget || budget.maxP : budget.maxP;
  const flatLabel = FT_INFO[tx.flatType].label + " resale";

  const ready = !tx.loading && !tx.error && tx.rows.length > 0;
  const noData = !tx.loading && !tx.error && tx.rows.length === 0;

  const stats = drawerStats(tx.rows, txSizeFilter);
  const townObj = TOWNS.find((t) => t.name === tx.town);
  const indicative = townObj
    ? (townPricing(townObj, tx.flatType, townStats) ??
        townPricing(townObj, tx.flatType, null))?.price ?? 0
    : 0;
  const vsNote = vsIndicativeNote(stats.txMedian, indicative);
  const txMedianFmt = fmtK(stats.txMedian);
  const txPsmFmt = stats.txPsm
    ? "$" + Math.round(stats.txPsm).toLocaleString("en-SG")
    : "—";

  const trendActive = trend.key === tx.town + "|" + tx.flatType;
  const trendLoading = !trendActive || trend.loading;
  const cutoff = trendCutoff();
  const trendRes = trendLoading ? null : computeTrend(trend.rows, cutoff);
  const anRows = trendLoading ? [] : analyticsRows(trend.rows, cutoff);
  const lease = computeLeaseDecay(anRows);
  const storey = computeStoreyBars(anRows);

  return createPortal(
    <>
      <div
        onClick={closeTx}
        className="fixed inset-0 z-50 bg-[rgba(26,29,31,.35)]"
      />
      <div
        className="fixed inset-y-0 right-0 z-[51] max-w-[96vw] overflow-y-auto bg-card px-7 py-[26px] shadow-drawer"
        style={{
          width: mapBig ? "min(1060px, 96vw)" : "460px",
          transition: "width .35s cubic-bezier(.22,1,.36,1)",
          animation: "fadeUp .3s ease both",
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <Kicker>Recent actual sales</Kicker>
            <div className="mt-1 font-serif text-[30px]">{tx.town}</div>
            <div className="text-[13px] text-muted">
              {flatLabel} · registered transactions, newest first
            </div>
          </div>
          <button
            onClick={closeTx}
            className="h-[34px] w-[34px] cursor-pointer rounded-lg border border-input-border bg-transparent text-[16px] text-muted"
          >
            ×
          </button>
        </div>

        {tx.loading && (
          <div className="py-10 text-center text-[14px] text-muted">
            Fetching live data from data.gov.sg…
          </div>
        )}

        {tx.error && (
          <div className="mt-6 rounded-[10px] bg-red-bg p-4 text-[13px] leading-[1.6] text-red">
            Couldn&apos;t reach data.gov.sg right now — check your connection
            and try again. The indicative medians in the list remain usable.
          </div>
        )}

        {noData && (
          <div className="mt-6 rounded-[10px] bg-beige p-4 text-[13px] leading-[1.6] text-body">
            No registered {flatLabel} sales found in {tx.town} recently — this
            flat type barely exists here. Try another town or flat type.
          </div>
        )}

        {ready && (
          <>
            <div className="mt-5 flex items-baseline gap-6 rounded-xl bg-ink px-[18px] py-4">
              <div>
                <div className="text-[11px] uppercase tracking-[0.1em] text-dark-muted">
                  Live median
                </div>
                <div className="font-serif text-[34px] text-accent">
                  {txMedianFmt}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.1em] text-dark-muted">
                  Median $/sqm
                </div>
                <div className="font-serif text-[34px] text-dark-text">
                  {txPsmFmt}
                </div>
              </div>
              <div className="text-[12px] leading-[1.5] text-dark-muted">
                {stats.countLabel}
                {vsNote && (
                  <>
                    <br />
                    {vsNote}
                  </>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-[12px] font-semibold text-muted">Size</span>
              {SIZE_DEFS.map((d) => {
                const on = txSizeFilter === d.key;
                return (
                  <button
                    key={d.key}
                    onClick={() => setTxSizeFilter(d.key)}
                    className={`cursor-pointer rounded-[20px] border px-[11px] py-1.5 text-[12px] font-semibold ${
                      on
                        ? "border-accent bg-accent text-white"
                        : "border-input-border bg-white text-body"
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
            {stats.sizeEmpty && (
              <div className="mt-2.5 rounded-[10px] bg-beige px-3.5 py-3 text-[12.5px] leading-[1.5] text-body">
                None of the recent sales fall in this size range — the stats
                above show all sizes instead.
              </div>
            )}

            <TrendCard loading={trendLoading} trend={trendRes} />
            <LeaseDecayCard loading={trendLoading} lease={lease} />
            <StoreyCard
              loading={trendLoading}
              bars={storey.bars}
              ready={storey.ready}
            />
            <CovHelper txMedianFmt={txMedianFmt} txMedian={stats.txMedian} />

            <MapCard />

            <div className="mt-[18px] flex flex-col">
              {stats.fltRows.map((r, i) => {
                const v = saleRowView(r, tx.flatType, effBudget);
                const g = tx.geo[addrKey(r)];
                const mrt = g ? mrtWalkLabel(g.lat, g.lng) : "";
                return (
                  <div
                    key={i}
                    className="flex justify-between gap-3 border-b border-hairline px-0.5 py-[11px]"
                  >
                    <div className="min-w-0">
                      <div className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-semibold">
                        {v.addr}
                      </div>
                      <div className="text-[12px] text-muted">
                        {v.month} · storey {v.storey} · {v.sqm} sqm ·{" "}
                        {v.leaseLeft} lease{v.modelNote}
                      </div>
                      {mrt && (
                        <div className="text-[12px] font-semibold text-teal">
                          {mrt}
                        </div>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <div
                        className="whitespace-nowrap text-[14px] font-bold"
                        style={{ color: v.priceColor }}
                      >
                        {v.priceFmt}
                      </div>
                      <div className="whitespace-nowrap text-[11px] text-faint">
                        {v.psmFmt}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div className="mt-4 text-[11px] leading-[1.5] text-faint">
          Source: HDB resale transactions via data.gov.sg. Prices shown are
          actual registered sale prices, not asking prices. Red = above your
          budget cap.
        </div>
      </div>
    </>,
    document.body,
  );
}
