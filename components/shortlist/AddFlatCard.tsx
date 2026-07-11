"use client";

import { Kicker } from "@/components/Kicker";
import { usePlanner } from "@/store/usePlanner";
import { TOWNS } from "@/lib/towns";
import type { Floor } from "@/lib/shortlist";

const fieldCls =
  "w-full rounded-lg border border-input-border bg-white px-3 py-2.5 text-sm";
const labelCls = "block text-[13px] font-semibold mb-1.5";

export function AddFlatCard() {
  const { f, setF, paste, setPaste, parseMsg, parsePaste, addFlat } = usePlanner();
  const num =
    (key: "price" | "lease" | "mrtWalk") =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setF({ [key]: parseFloat(e.target.value) || 0 });
  const chk =
    (key: "school1km" | "unblocked" | "nearParents") =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setF({ [key]: e.target.checked });

  return (
    <div className="rounded-xl border border-card-border bg-card p-[22px]">
      <Kicker className="mb-1.5">Add a flat you&apos;re eyeing</Kicker>
      <div className="mb-4 text-[13px] text-muted">
        Scored with your slider weights from the Town explorer. Saved on this
        device.
      </div>

      <div className="mb-[18px] rounded-[10px] bg-beige p-3.5">
        <label className="mb-1.5 block text-[13px] font-bold">
          ⚡ Quick-add from a listing
        </label>
        <textarea
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          rows={3}
          placeholder="Paste the listing summary from 99.co / PropertyGuru — e.g. 'Blk 420 Clementi Ave 1 · 4-room · $768,000 · 68 years lease · 6 min walk to Clementi MRT · high floor'"
          className="w-full resize-y rounded-lg border border-input-border bg-white px-3 py-2.5 text-[13px] leading-[1.5]"
        />
        <button
          onClick={parsePaste}
          className="mt-2 cursor-pointer rounded-lg border border-sand bg-white px-3.5 py-2 text-[13px] font-semibold text-ink"
        >
          Fill form from paste
        </button>
        {parseMsg && (
          <div className="mt-2 text-xs leading-[1.5] text-body">{parseMsg}</div>
        )}
      </div>

      <label className={labelCls}>Label (e.g. &quot;Blk 123 Clementi Ave 4&quot;)</label>
      <input
        type="text"
        value={f.label}
        onChange={(e) => setF({ label: e.target.value })}
        placeholder="Block & street"
        className={fieldCls}
      />

      <label className={`${labelCls} mt-3`}>Town</label>
      <select
        value={f.town}
        onChange={(e) => setF({ town: e.target.value })}
        className={fieldCls}
      >
        {TOWNS.map((t) => (
          <option key={t.name} value={t.name}>
            {t.name}
          </option>
        ))}
      </select>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <div>
          <label className={labelCls}>Asking price</label>
          <input type="number" step={10000} value={f.price} onChange={num("price")} className={fieldCls} />
        </div>
        <div>
          <label className={labelCls}>Lease left (yrs)</label>
          <input type="number" step={1} value={f.lease} onChange={num("lease")} className={fieldCls} />
        </div>
        <div>
          <label className={labelCls}>Walk to MRT (min)</label>
          <input type="number" step={1} value={f.mrtWalk} onChange={num("mrtWalk")} className={fieldCls} />
        </div>
        <div>
          <label className={labelCls}>Floor level</label>
          <select
            value={f.floor}
            onChange={(e) => setF({ floor: e.target.value as Floor })}
            className={fieldCls}
          >
            <option value="low">Low (1–5)</option>
            <option value="mid">Mid (6–12)</option>
            <option value="high">High (13+)</option>
          </select>
        </div>
      </div>

      <div className="mt-3.5 flex flex-col gap-2">
        <label className="flex cursor-pointer items-center gap-2 text-[13px]">
          <input type="checkbox" checked={f.school1km} onChange={chk("school1km")} /> Primary school within 1 km
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-[13px]">
          <input type="checkbox" checked={f.unblocked} onChange={chk("unblocked")} /> Unblocked view
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-[13px]">
          <input type="checkbox" checked={f.nearParents} onChange={chk("nearParents")} /> Within 4 km of parents
        </label>
      </div>

      <button
        onClick={addFlat}
        className="mt-[18px] w-full cursor-pointer rounded-[10px] bg-accent p-[13px] text-[15px] font-bold text-white hover:brightness-[1.08]"
      >
        Add to shortlist
      </button>
    </div>
  );
}
