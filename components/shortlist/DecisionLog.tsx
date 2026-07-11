"use client";

import { Kicker } from "@/components/Kicker";
import { usePlanner } from "@/store/usePlanner";
import { fmt } from "@/lib/finance";

export function DecisionLog() {
  const { decisions, restoreDecision, forgetDecision } = usePlanner();

  return (
    <div className="rounded-xl border border-card-border bg-card p-[22px]">
      <Kicker>Decision log — flats we passed on</Kicker>
      <div className="mt-1 text-[13px] text-muted">
        So you never second-guess a decision twice.
      </div>
      <div className="mt-2.5">
        {decisions.map((d, i) => (
          <div
            key={i}
            className="flex items-baseline gap-3.5 border-b border-hairline py-3"
          >
            <div className="min-w-0 flex-1">
              <div className="text-sm">
                <span className="font-bold">{d.flat.label}</span>{" "}
                <span className="text-xs text-muted">
                  {d.flat.town} · {fmt(d.flat.price)} · passed {d.date}
                </span>
              </div>
              <div className="mt-[3px] text-[13px] italic text-red">
                &quot;{d.reason}&quot;
              </div>
            </div>
            <button
              onClick={() => restoreDecision(i)}
              className="shrink-0 cursor-pointer rounded-lg border border-input-border px-2.5 py-1.5 text-xs font-semibold text-body"
            >
              Restore
            </button>
            <button
              onClick={() => forgetDecision(i)}
              title="Delete log entry"
              className="h-[30px] w-[30px] shrink-0 cursor-pointer rounded-lg border border-input-border text-sm text-muted"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
