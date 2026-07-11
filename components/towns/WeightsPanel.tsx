"use client";

import { Kicker } from "@/components/Kicker";
import { usePlanner } from "@/store/usePlanner";
import { fmtK, type FlatType } from "@/lib/finance";
import { FT_INFO, FT_ORDER, type Weights } from "@/lib/towns";

const WEIGHT_DEFS: { key: keyof Weights; label: string }[] = [
  { key: "value", label: "Price value" },
  { key: "mrt", label: "MRT & commute" },
  { key: "lease", label: "Lease runway" },
  { key: "schools", label: "Primary schools" },
  { key: "amenities", label: "Hawkers, parks, daily life" },
  { key: "growth", label: "Future growth & new lines" },
];

const THIN_NOTE_EXEC =
  "Executive flats stopped being built around 2000 — only a handful change hands per town each month, so medians swing. Click a town to see its actual registered sales.";
const THIN_NOTE_JUMBO =
  "Jumbo flats are 1980s–90s conversions of adjoined smaller flats — only a few dozen transact islandwide each year, mostly in Yishun, Woodlands and Jurong West. Treat medians as rough guides and click a town for its actual sales.";

export function WeightsPanel({ effBudget }: { effBudget: number }) {
  const { inp, setInp, w, setW } = usePlanner();
  const ft = inp.flatType;
  const thinMarket = ft === "EA" || ft === "EM" || ft === "J";

  return (
    <div className="sticky top-5 self-start rounded-xl border border-card-border bg-card p-[22px]">
      <Kicker className="mb-1">What matters to you?</Kicker>
      <div className="mb-[18px] text-[13px] text-muted">
        Drag the sliders — towns re-rank live.
      </div>

      {WEIGHT_DEFS.map(({ key, label }, i) => (
        <div key={key}>
          <label className="mb-1 flex justify-between text-[13px] font-semibold">
            <span>{label}</span>
            <span className="text-accent">{w[key]}</span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={w[key]}
            onChange={(e) => setW({ [key]: parseInt(e.target.value) })}
            className={`w-full ${i === WEIGHT_DEFS.length - 1 ? "mb-[18px]" : "mb-3.5"}`}
          />
        </div>
      ))}

      <div className="border-t border-hairline pt-3.5">
        <label className="mb-1.5 block text-[13px] font-semibold">
          Comparing prices for
        </label>
        <div className="flex flex-wrap gap-1.5">
          {FT_ORDER.map((k: FlatType) => {
            const on = ft === k;
            return (
              <button
                key={k}
                onClick={() => setInp({ flatType: k })}
                className={`cursor-pointer rounded-lg border px-[11px] py-2 text-[12.5px] font-semibold ${
                  on
                    ? "border-accent bg-accent text-white"
                    : "border-input-border bg-white text-body"
                }`}
              >
                {FT_INFO[k].short}
              </button>
            );
          })}
        </div>
        {thinMarket && (
          <div className="mt-2.5 text-[12px] leading-[1.55] text-amber">
            {ft === "J" ? THIN_NOTE_JUMBO : THIN_NOTE_EXEC}
          </div>
        )}
        <div className="mt-3 text-[12px] leading-[1.5] text-muted">
          Dot = within your {fmtK(effBudget)} budget cap. Medians are indicative
          of recent transactions; individual blocks vary a lot.
        </div>
      </div>
    </div>
  );
}
