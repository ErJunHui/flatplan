"use client";

// Share-summary dialog (header "↗ Share summary" button). Print CSS in
// globals.css shows only #print-summary; "Copy as text" assembles the
// plaintext plan ported verbatim from the prototype's copySummary().

import { useEffect } from "react";
import { usePlanner } from "@/store/usePlanner";
import { computeBudget, fmt, fmtK } from "@/lib/finance";
import { FT_INFO, rankTowns } from "@/lib/towns";
import { useTownStats } from "@/lib/useTownStats";
import { scoreFlat } from "@/lib/shortlist";

export function ShareSummary() {
  const {
    inp, w, budgetMode, customBudget, shortlist,
    sumOpen, setSumOpen, copied, setCopied,
  } = usePlanner();
  const { stats } = useTownStats();

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied, setCopied]);

  if (!sumOpen) return null;

  const budget = computeBudget(inp);
  const effBudget =
    budgetMode === "custom" ? customBudget || budget.maxP : budget.maxP;
  const fti = FT_INFO[inp.flatType];
  const order = [...rankTowns(w, inp.flatType, stats).scored].sort(
    (a, b) => b.raw - a.raw,
  );
  const scoredFlats = shortlist
    .map((fl) => ({ ...fl, score: scoreFlat(fl, w) }))
    .sort((a, b) => b.score - a.score);

  const sumDate = new Date().toLocaleDateString("en-SG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const route = budget.hdbIsBetter ? "HDB loan" : "bank loan";

  const copySummary = () => {
    const lines: string[] = [];
    lines.push("OUR HDB RESALE PLAN — " + sumDate);
    lines.push("");
    lines.push(
      "Buying power: " + fmtK(budget.maxP) + " via " + route +
        " (repay " + fmt(budget.pmtAtMax) + "/mo)",
    );
    lines.push("Planning cap: " + fmtK(effBudget));
    lines.push(
      "Grants: " + fmt(budget.grants) + " (EHG " + fmt(budget.ehg) +
        ", Family " + fmt(budget.familyGrant) + ", Proximity " + fmt(budget.phg) + ")",
    );
    lines.push("Cash " + fmtK(inp.cash) + " · CPF OA " + fmtK(inp.cpf));
    lines.push("");
    lines.push(
      "Priorities: MRT " + w.mrt + ", Price " + w.value + ", Lease " + w.lease +
        ", Schools " + w.schools + ", Amenities " + w.amenities + ", Growth " + w.growth,
    );
    lines.push("");
    lines.push("TOP TOWNS (" + fti.label + " medians):");
    order.slice(0, 5).forEach((t, i) => {
      lines.push(
        i + 1 + ". " + t.name + " — " + fmtK(t.price) + ", score " +
          Math.round(t.raw * 100) +
          (t.price <= effBudget ? " (within cap)" : " (over cap)"),
      );
    });
    if (scoredFlats.length) {
      lines.push("");
      lines.push("SHORTLISTED FLATS:");
      scoredFlats.forEach((s) => {
        // prototype lowercases the whole pill label, unit suffix included
        const afford = (
          s.price <= effBudget ? "Within budget" : "Over by " + fmtK(s.price - effBudget)
        ).toLowerCase();
        lines.push(
          "- " + s.label + " (" + s.town + ") — " + fmt(s.price) + ", " +
            s.lease + " yrs lease, " + s.mrtWalk + " min to MRT — score " +
            s.score + ", " + afford,
        );
      });
    }
    lines.push("");
    lines.push("Estimates only — grants confirmed via HFE letter. Made with Flatplan.");
    try {
      navigator.clipboard.writeText(lines.join("\n"));
    } catch {}
    setCopied(true);
  };

  return (
    <>
      <div
        onClick={() => setSumOpen(false)}
        className="fixed inset-0 z-70 bg-[rgba(26,29,31,.45)]"
      />
      <div
        id="print-summary"
        // centered via inset-x + mx-auto (not translate): LightningCSS drops a
        // print-media `translate: none` override, so keep the dialog translate-free
        className="fixed inset-x-0 top-[4vh] z-71 mx-auto max-h-[92vh] w-[min(720px,94vw)] overflow-y-auto rounded-2xl bg-card px-[38px] py-[34px] shadow-overlay"
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-[2px] bg-accent" />
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Flatplan · shared summary
              </span>
            </div>
            <div className="mt-2 font-serif text-[34px]">
              Our HDB resale plan
            </div>
            <div className="text-[13px] text-muted">{sumDate}</div>
          </div>
          <button
            onClick={() => setSumOpen(false)}
            className="no-print h-[34px] w-[34px] cursor-pointer rounded-lg border border-input-border bg-transparent text-base text-muted"
          >
            ×
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-ink px-[18px] py-4 text-dark-text">
            <div className="text-[11px] uppercase tracking-[0.1em] text-dark-muted">
              Buying power
            </div>
            <div className="font-serif text-[30px] text-accent">
              {fmtK(budget.maxP)}
            </div>
            <div className="text-xs text-dark-muted">
              via {route} · {fmt(budget.pmtAtMax)}/mo
            </div>
          </div>
          <div className="rounded-xl bg-beige px-[18px] py-4">
            <div className="text-[11px] uppercase tracking-[0.1em] text-muted">
              Planning cap
            </div>
            <div className="font-serif text-[30px]">{fmtK(effBudget)}</div>
            <div className="text-xs text-muted">
              grants {fmtK(budget.grants)} · cash {fmtK(inp.cash)} · CPF{" "}
              {fmtK(inp.cpf)}
            </div>
          </div>
        </div>
        <div className="mt-2.5 text-[13px] text-body">
          Grants: EHG {fmt(budget.ehg)} · Family Grant {fmt(budget.familyGrant)}{" "}
          · Proximity {fmt(budget.phg)}
        </div>

        <div className="mt-[22px]">
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Our priorities
          </div>
          <div className="mt-1.5 text-[13px] text-body">
            MRT &amp; commute {w.mrt} · Price value {w.value} · Lease {w.lease}{" "}
            · Schools {w.schools} · Amenities {w.amenities} · Growth {w.growth}{" "}
            (out of 100 each)
          </div>
        </div>

        <div className="mt-[22px]">
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Top towns for us right now
          </div>
          {order.slice(0, 5).map((t, i) => (
            <div
              key={t.name}
              className="flex items-baseline gap-3 border-b border-hairline py-[9px] text-sm"
            >
              <span className="w-5 font-serif text-lg text-sand">{i + 1}</span>
              <span className="flex-1 font-bold">{t.name}</span>
              <span className="text-muted">{fmtK(t.price)} median</span>
              <span
                className={`font-semibold ${t.price <= effBudget ? "text-green" : "text-red"}`}
              >
                {t.price <= effBudget ? "within cap" : "over cap"}
              </span>
              <span className="w-[30px] text-right font-bold">
                {Math.round(t.raw * 100)}
              </span>
            </div>
          ))}
        </div>

        {scoredFlats.length > 0 && (
          <div className="mt-[22px]">
            <div className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
              Flats on our shortlist
            </div>
            {scoredFlats.map((s, i) => {
              const affordable = s.price <= effBudget;
              return (
                <div
                  key={i}
                  className="flex items-baseline gap-3 border-b border-hairline py-[9px] text-sm"
                >
                  <span className="flex-1 font-bold">{s.label}</span>
                  <span className="text-muted">{s.town}</span>
                  <span className="text-muted">{fmt(s.price)}</span>
                  <span
                    className={`font-semibold ${affordable ? "text-green" : "text-red"}`}
                  >
                    {affordable
                      ? "Within budget"
                      : "Over by " + fmtK(s.price - effBudget)}
                  </span>
                  <span
                    className={`w-[30px] text-right font-bold ${
                      s.score >= 70
                        ? "text-green"
                        : s.score >= 50
                          ? "text-amber"
                          : "text-red"
                    }`}
                  >
                    {s.score}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-5 text-[11px] leading-[1.5] text-faint">
          Planning estimates from published HDB/CPF/IRAS rules and recent
          transaction levels — not financial advice. Grant amounts confirmed
          only by the HFE letter.
        </div>

        <div className="no-print mt-[22px] flex gap-2.5">
          <button
            onClick={() => window.print()}
            className="cursor-pointer rounded-[9px] bg-accent px-[18px] py-[11px] text-sm font-bold text-white"
          >
            Print / Save as PDF
          </button>
          <button
            onClick={copySummary}
            className="cursor-pointer rounded-[9px] border border-sand bg-white px-[18px] py-[11px] text-sm font-semibold text-ink"
          >
            {copied ? "Copied ✓" : "Copy as text"}
          </button>
        </div>
      </div>
    </>
  );
}
