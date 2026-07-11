"use client";

import { usePlanner } from "@/store/usePlanner";
import { computeBudget } from "@/lib/finance";
import { scoreFlat } from "@/lib/shortlist";
import { ListingsCard } from "./ListingsCard";
import { AddFlatCard } from "./AddFlatCard";
import { FlatCard } from "./FlatCard";
import { CommuteMatrix } from "./CommuteMatrix";
import { DecisionLog } from "./DecisionLog";

export function ShortlistTab() {
  const { inp, w, budgetMode, customBudget, shortlist, decisions } = usePlanner();

  const budget = computeBudget(inp);
  const effBudget =
    budgetMode === "custom" ? customBudget || budget.maxP : budget.maxP;

  // Best score first; keep each flat's store index for remove/pass actions.
  const scored = shortlist
    .map((fl, idx) => ({ fl, idx, score: scoreFlat(fl, w) }))
    .sort((a, b) => b.score - a.score);

  return (
    <div className="grid grid-cols-[340px_1fr] gap-6">
      <div className="flex flex-col gap-4 self-start">
        <ListingsCard />
        <AddFlatCard />
      </div>

      <div className="flex flex-col gap-3.5">
        {shortlist.length === 0 && (
          <div className="rounded-xl border-2 border-dashed border-input-border px-8 py-12 text-center text-muted">
            <div className="font-serif text-[26px] text-body">No flats yet</div>
            <div className="mx-auto mt-2 max-w-[380px] text-sm">
              When you start viewing listings, add each serious contender here
              — they&apos;ll be scored against your priorities and your budget,
              side by side.
            </div>
          </div>
        )}
        {scored.map(({ fl, idx, score }) => (
          <FlatCard
            key={idx}
            fl={fl}
            idx={idx}
            score={score}
            effBudget={effBudget}
            phgNow={budget.phg}
          />
        ))}
        {shortlist.length > 0 && <CommuteMatrix />}
        {decisions.length > 0 && <DecisionLog />}
      </div>
    </div>
  );
}
