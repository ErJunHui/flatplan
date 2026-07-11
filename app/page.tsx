"use client";

import { useEffect, useState } from "react";
import { usePlanner } from "@/store/usePlanner";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { type TabId } from "@/components/TabNav";
import { BudgetTab } from "@/components/budget/BudgetTab";
import { TownsTab } from "@/components/towns/TownsTab";
import { ShortlistTab } from "@/components/shortlist/ShortlistTab";
import { ProcessTab } from "@/components/process/ProcessTab";
import { PoliciesTab } from "@/components/policies/PoliciesTab";
import { ShareSummary } from "@/components/summary/ShareSummary";

export default function Home() {
  const [tab, setTab] = useState<TabId>("plan");
  const hydrateShortlist = usePlanner((s) => s.hydrateShortlist);
  const setSumOpen = usePlanner((s) => s.setSumOpen);

  // Saved shortlist + decision log load after mount (localStorage is
  // browser-only; the share summary needs them even before Tab 3 opens).
  useEffect(hydrateShortlist, [hydrateShortlist]);

  return (
    <div className="min-h-screen bg-page pb-20 text-ink">
      <Header active={tab} onChange={setTab} onShare={() => setSumOpen(true)} />

      <main className="mx-auto max-w-[1120px] p-7">
        {/* key forces remount so the fadeUp animation replays per tab */}
        <div key={tab} className="animate-fade-up">
          {tab === "plan" && <BudgetTab />}
          {tab === "towns" && <TownsTab />}
          {tab === "shortlist" && <ShortlistTab />}
          {tab === "process" && <ProcessTab />}
          {tab === "policies" && <PoliciesTab />}
        </div>
      </main>

      <Footer />
      <ShareSummary />
    </div>
  );
}
