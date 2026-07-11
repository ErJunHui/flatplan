"use client";

// Tab 5 — filter pills + six policy section cards. Content is static
// (lib/policies.ts, ported verbatim); only the filter is interactive.

import { usePlanner } from "@/store/usePlanner";
import { POLICY_SECTIONS, POL_FILTERS } from "@/lib/policies";

export function PoliciesTab() {
  const { polFilter, setPolFilter } = usePlanner();
  const sections = POLICY_SECTIONS.filter(
    (sec) => polFilter === "all" || sec.cat === polFilter,
  );

  return (
    <div className="mx-auto max-w-[900px]">
      <div className="mb-1.5 font-serif text-[30px]">
        The rulebook, in plain language
      </div>
      <div className="max-w-[680px] text-sm leading-[1.6] text-muted">
        Every current policy that shapes what you can buy and how much help you
        get — across new (BTO) and resale flats. Checked against HDB / CPF /
        MND sources, July 2026. Your HFE letter is always the final word.
      </div>

      <div className="mt-[18px] flex flex-wrap gap-1.5">
        {POL_FILTERS.map(([key, label]) => {
          const on = polFilter === key;
          return (
            <button
              key={key}
              onClick={() => setPolFilter(key)}
              className={`cursor-pointer rounded-[20px] border px-[13px] py-2 text-[13px] font-semibold ${
                on
                  ? "border-accent bg-accent text-white"
                  : "border-input-border bg-white text-body"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {sections.map((sec) => (
        <div
          key={sec.cat}
          className="mt-4 rounded-xl border border-card-border bg-card px-[26px] py-6"
        >
          <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                {sec.kicker}
              </div>
              <div className="mt-[3px] font-serif text-[25px]">{sec.title}</div>
            </div>
            {sec.tag && (
              <span className="rounded-[20px] bg-beige px-[11px] py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-muted">
                {sec.tag}
              </span>
            )}
          </div>
          {sec.items.map((it) => (
            <div
              key={it.name}
              className="grid grid-cols-[205px_1fr] gap-[18px] border-t border-hairline py-[13px]"
            >
              <div>
                <div className="text-sm font-bold leading-[1.4]">{it.name}</div>
                {it.tag && (
                  <span className="mt-1.5 inline-block rounded-[20px] bg-red-bg px-2 py-[3px] text-[10px] font-bold uppercase tracking-[0.06em] text-red">
                    {it.tag}
                  </span>
                )}
              </div>
              <div className="text-[13.5px] leading-[1.65] text-body">
                {it.detail}
              </div>
            </div>
          ))}
          <div className="border-t border-hairline pt-3">
            <a
              href={sec.link}
              target="_blank"
              rel="noreferrer"
              className="text-[12.5px] font-semibold text-teal no-underline"
            >
              Verify on {sec.linkLabel} ↗
            </a>
          </div>
        </div>
      ))}

      <div className="mt-4 rounded-xl bg-beige px-5 py-4 text-xs leading-[1.6] text-muted">
        Summaries simplified for planning — edge cases (divorce, inheritance,
        non-citizen spouses, second-timers) carry extra rules. HDB&apos;s
        official pages and your HFE letter outcome always take precedence.
      </div>
    </div>
  );
}
