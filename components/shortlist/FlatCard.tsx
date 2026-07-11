"use client";

import { usePlanner } from "@/store/usePlanner";
import { fmt, fmtK } from "@/lib/finance";
import { flatRemarks, type Flat } from "@/lib/shortlist";

export function FlatCard({
  fl,
  idx,
  score,
  effBudget,
  phgNow,
}: {
  fl: Flat;
  idx: number; // index in the unsorted store list
  score: number;
  effBudget: number;
  phgNow: number;
}) {
  const {
    passingIdx, passReason, setPassReason, startPass, cancelPass, confirmPass, removeFlat,
  } = usePlanner();

  const scoreColor = score >= 70 ? "text-green" : score >= 50 ? "text-amber" : "text-red";
  const affordable = fl.price <= effBudget;

  return (
    <div className="flex items-center gap-5 rounded-xl border border-card-border bg-card px-[22px] py-5 animate-[fadeUp_.35s_ease_both]">
      <div className={`w-[74px] text-center font-serif text-[44px] leading-none ${scoreColor}`}>
        {score}
        <div className="mt-1 font-sans text-[10px] uppercase tracking-[0.1em] text-muted">
          score
        </div>
      </div>
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[17px] font-bold">{fl.label}</span>
          <span className="text-xs text-muted">{fl.town}</span>
          <span
            className={`rounded-[20px] px-[9px] py-[3px] text-[11px] font-bold uppercase tracking-[0.06em] ${
              affordable ? "bg-green-bg text-green" : "bg-red-bg text-red"
            }`}
          >
            {affordable ? "Within budget" : "Over by " + fmtK(fl.price - effBudget)}
          </span>
        </div>
        <div className="mt-1.5 text-[13px] text-body">
          {fmt(fl.price)} · {fl.lease} yrs lease · {fl.mrtWalk} min to MRT · {fl.floor} floor
        </div>
        <div className="mt-1 text-[13px] text-muted">{flatRemarks(fl, phgNow)}</div>
        {passingIdx === idx && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={passReason}
              onChange={(e) => setPassReason(e.target.value)}
              placeholder="Why are you passing? e.g. west sun all afternoon, reno too costly"
              className="min-w-[220px] flex-1 rounded-lg border border-input-border bg-white px-3 py-2 text-[13px]"
            />
            <button
              onClick={() => confirmPass(idx)}
              className="cursor-pointer rounded-lg bg-red px-3.5 py-2 text-[13px] font-bold text-white"
            >
              Log it
            </button>
            <button
              onClick={cancelPass}
              className="cursor-pointer rounded-lg border border-input-border px-3 py-2 text-[13px] font-semibold text-muted"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <button
          onClick={() => removeFlat(idx)}
          title="Remove without logging"
          className="h-[34px] w-[34px] cursor-pointer rounded-lg border border-input-border text-base text-muted"
        >
          ×
        </button>
        <button
          onClick={() => startPass(idx)}
          title="Pass on this flat and log why"
          className="cursor-pointer rounded-lg border border-input-border px-2.5 py-1.5 text-xs font-semibold text-muted hover:border-red hover:text-red"
        >
          Pass ↓
        </button>
      </div>
    </div>
  );
}
