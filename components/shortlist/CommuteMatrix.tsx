"use client";

import { Kicker } from "@/components/Kicker";
import { usePlanner } from "@/store/usePlanner";
import { STATIONS, townStation, trainMins } from "@/lib/stations";

// Alphabetical, deduped (the raw list repeats interchange entries).
const STATION_NAMES = [...new Set(STATIONS.map((s) => s[0]))].sort((a, b) =>
  a.localeCompare(b),
);

const selectCls =
  "rounded-lg border border-input-border bg-white px-2.5 py-[7px] text-[13px]";

function totalColor(total: number) {
  return total <= 35 ? "text-green" : total <= 50 ? "text-amber" : "text-red";
}

export function CommuteMatrix() {
  const { shortlist, workA, workB, setWorkA, setWorkB } = usePlanner();

  return (
    <div className="rounded-xl border border-card-border bg-card p-[22px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Kicker>Commute matrix — door to station</Kicker>
        <div className="flex items-center gap-2 text-[13px]">
          <select value={workA} onChange={(e) => setWorkA(e.target.value)} className={selectCls}>
            {STATION_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <span className="text-muted">&amp;</span>
          <select value={workB} onChange={(e) => setWorkB(e.target.value)} className={selectCls}>
            {STATION_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-3">
        {shortlist.map((fl, i) => {
          const st = townStation(fl.town);
          const cells = [workA, workB].map((dest) => {
            const train = trainMins(st, dest);
            return {
              total: fl.mrtWalk + train + 5,
              detail: fl.mrtWalk + " walk + " + train + " rail via " + st,
            };
          });
          return (
            <div
              key={i}
              className="grid grid-cols-[1fr_150px_150px] items-center gap-3 border-b border-hairline py-2.5"
            >
              <div className="min-w-0 truncate text-sm font-semibold">
                {fl.label}{" "}
                <span className="text-xs font-normal text-muted">{fl.town}</span>
              </div>
              {cells.map((c, j) => (
                <div key={j}>
                  <div className={`text-[15px] font-bold ${totalColor(c.total)}`}>
                    ~{c.total} min
                  </div>
                  <div className="text-[11px] text-muted">{c.detail}</div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <div className="mt-2.5 text-[11px] leading-[1.5] text-faint">
        Walk time from your input + estimated rail time between stations (incl.
        wait) + 5 min at the far end. Estimates, not routed journeys —
        transfers can add a few minutes.
      </div>
    </div>
  );
}
