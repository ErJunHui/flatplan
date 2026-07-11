"use client";

import { createPortal } from "react-dom";
import { Kicker } from "@/components/Kicker";
import { usePlanner } from "@/store/usePlanner";
import { fmtK } from "@/lib/finance";
import { FT_INFO, type ScoredTown } from "@/lib/towns";

function Row({
  label,
  value,
  best,
  color,
}: {
  label: string;
  value: React.ReactNode;
  best?: boolean;
  color?: string;
}) {
  return (
    <div className="flex justify-between border-t border-hairline py-2 text-[13px]">
      <span className="text-muted">{label}</span>
      <span
        className={
          color ?? (best ? "font-bold text-accent" : "font-medium text-ink")
        }
      >
        {value}
      </span>
    </div>
  );
}

export function CompareOverlay({
  scored,
  effBudget,
}: {
  scored: ScoredTown[];
  effBudget: number;
}) {
  const { inp, compare, cmpOpen, setCmpOpen } = usePlanner();
  const sel = compare
    .map((n) => scored.find((t) => t.name === n))
    .filter((t): t is ScoredTown => Boolean(t));
  if (!cmpOpen || sel.length === 0) return null;

  const fti = FT_INFO[inp.flatType];
  const best = {
    price: Math.min(...sel.map((t) => t.price)),
    lease: Math.max(...sel.map((t) => t.lease)),
    commute: Math.min(...sel.map((t) => t.commute)),
    mrt: Math.max(...sel.map((t) => t.mrt)),
    schools: Math.max(...sel.map((t) => t.schools)),
    amenities: Math.max(...sel.map((t) => t.amenities)),
    growth: Math.max(...sel.map((t) => t.growth)),
    raw: Math.max(...sel.map((t) => t.raw)),
  };
  const close = () => setCmpOpen(false);

  // Portal: the tab panel's fadeUp animation leaves a transform on the
  // wrapper, which would otherwise re-anchor this fixed overlay to the panel.
  return createPortal(
    <>
      <div
        onClick={close}
        className="fixed inset-0 z-60 bg-[rgba(26,29,31,.45)]"
      />
      <div className="fixed left-1/2 top-1/2 z-61 max-h-[86vh] w-[min(1020px,94vw)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-card px-[30px] py-7 shadow-overlay">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <Kicker>Side by side</Kicker>
            <div className="mt-1 font-serif text-[30px]">
              Town comparison — {fti.label}
            </div>
            <div className="text-[13px] text-muted">
              Highlighted figures are the best of the towns compared.
            </div>
          </div>
          <button
            onClick={close}
            className="h-[34px] w-[34px] cursor-pointer rounded-lg border border-input-border bg-transparent text-[16px] text-muted"
          >
            ×
          </button>
        </div>
        <div
          className="grid gap-3.5"
          style={{ gridTemplateColumns: `repeat(${sel.length}, 1fr)` }}
        >
          {sel.map((t) => {
            const affordable = t.price <= effBudget;
            return (
              <div
                key={t.name}
                className="rounded-xl border border-card-border p-[18px]"
              >
                <div className="flex items-baseline justify-between">
                  <div className="text-[17px] font-bold">{t.name}</div>
                  <div
                    className={`font-serif text-[30px] ${t.raw === best.raw ? "text-accent" : "text-ink"}`}
                  >
                    {Math.round(t.raw * 100)}
                  </div>
                </div>
                <div className="mb-2.5 text-[12px] text-muted">
                  {t.region} · weighted score
                </div>
                <Row
                  label="Median price"
                  value={fmtK(t.price)}
                  best={t.price === best.price}
                />
                <Row
                  label="Vs your cap"
                  value={
                    affordable
                      ? "Within cap"
                      : `Over by ${fmtK(t.price - effBudget)}`
                  }
                  color={
                    affordable
                      ? "font-semibold text-green"
                      : "font-semibold text-red"
                  }
                />
                <Row
                  label="Typical lease left"
                  value={`${t.lease} yrs`}
                  best={t.lease === best.lease}
                />
                <Row
                  label="Commute to town"
                  value={`~${t.commute} min`}
                  best={t.commute === best.commute}
                />
                <Row
                  label="MRT coverage"
                  value={`${t.mrt}/10`}
                  best={t.mrt === best.mrt}
                />
                <Row
                  label="Primary schools"
                  value={`${t.schools}/10`}
                  best={t.schools === best.schools}
                />
                <Row
                  label="Daily amenities"
                  value={`${t.amenities}/10`}
                  best={t.amenities === best.amenities}
                />
                <Row
                  label="Future growth"
                  value={`${t.growth}/10`}
                  best={t.growth === best.growth}
                />
                <div className="border-t border-hairline pt-2.5 text-[12px] leading-[1.5] text-muted">
                  {t.note}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>,
    document.body,
  );
}
