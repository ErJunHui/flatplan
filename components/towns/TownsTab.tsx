"use client";

import { usePlanner } from "@/store/usePlanner";
import { computeBudget } from "@/lib/finance";
import { FT_INFO, rankTowns } from "@/lib/towns";
import { useTownStats } from "@/lib/useTownStats";
import { WeightsPanel } from "./WeightsPanel";
import { RankList } from "./RankList";
import { CompareBar } from "./CompareBar";
import { CompareOverlay } from "./CompareOverlay";
import { TxDrawer } from "@/components/drawer/TxDrawer";

export function TownsTab() {
  const { inp, w, budgetMode, customBudget } = usePlanner();
  const { stats, loading: statsLoading } = useTownStats();

  const budget = computeBudget(inp);
  const effBudget =
    budgetMode === "custom" ? customBudget || budget.maxP : budget.maxP;
  const { scored, missing } = rankTowns(w, inp.flatType, stats);
  const fti = FT_INFO[inp.flatType];

  const sourceLabel = stats
    ? "live medians · last 6 months"
    : statsLoading
      ? "fetching live medians…"
      : "indicative (offline)";

  return (
    <>
      <div className="grid grid-cols-[300px_1fr] gap-6">
        <WeightsPanel effBudget={effBudget} />
        <RankList scored={scored} effBudget={effBudget} />
      </div>
      <div className="ml-[324px] mt-3.5 text-[12px] leading-[1.6] text-faint">
        Medians: {sourceLabel}.
        {missing.length > 0 && (
          <>
            {" "}
            No real {fti.label} stock in:{" "}
            {missing.map((t) => t.name).join(", ")} — hidden for this flat
            type.
          </>
        )}
      </div>
      <CompareBar />
      <CompareOverlay scored={scored} effBudget={effBudget} />
      <TxDrawer />
    </>
  );
}
