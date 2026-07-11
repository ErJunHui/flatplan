"use client";

import { Kicker } from "@/components/Kicker";
import { usePlanner } from "@/store/usePlanner";
import type { FlatType, Parents } from "@/lib/finance";

const fieldCls =
  "w-full rounded-lg border border-input-border bg-white px-3 py-2.5 text-[15px]";

function Label({
  first = false,
  className,
  children,
}: {
  first?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`block text-[13px] font-semibold ${className ?? (first ? "mb-1.5" : "mt-3.5 mb-1.5")}`}
    >
      {children}
    </label>
  );
}

export function InputsCard() {
  const { inp, setInp } = usePlanner();
  const num =
    (key: "income" | "debts" | "cash" | "cpf" | "tenure" | "bankRate") =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setInp({ [key]: parseFloat(e.target.value) || 0 });

  return (
    <div className="rounded-xl border border-card-border bg-card p-[22px]">
      <Kicker className="mb-4">Your numbers</Kicker>

      <Label first>Combined gross monthly income</Label>
      <input type="number" step={250} value={inp.income} onChange={num("income")} className={fieldCls} />

      <Label>Monthly debt repayments (car, loans)</Label>
      <input type="number" step={100} value={inp.debts} onChange={num("debts")} className={fieldCls} />

      <Label>Cash savings for the purchase</Label>
      <input type="number" step={5000} value={inp.cash} onChange={num("cash")} className={fieldCls} />

      <Label>Combined CPF OA balance</Label>
      <input type="number" step={5000} value={inp.cpf} onChange={num("cpf")} className={fieldCls} />

      <Label>Flat type</Label>
      <select
        value={inp.flatType}
        onChange={(e) => setInp({ flatType: e.target.value as FlatType })}
        className={fieldCls}
      >
        <option value="4">4-room</option>
        <option value="5">5-room</option>
        <option value="EA">Executive Apartment</option>
        <option value="EM">Executive Maisonette</option>
        <option value="J">Jumbo (adjoined)</option>
      </select>

      <Label>Living near parents?</Label>
      <select
        value={inp.parents}
        onChange={(e) => setInp({ parents: e.target.value as Parents })}
        className={fieldCls}
      >
        <option value="none">No / not planned</option>
        <option value="near">Within 4 km of parents</option>
        <option value="with">Living with parents</option>
      </select>

      <Label className="mt-4 mb-1">Loan tenure — {inp.tenure} years</Label>
      <input type="range" min={10} max={30} step={1} value={inp.tenure} onChange={num("tenure")} className="w-full" />

      <Label className="mt-3 mb-1">Bank rate assumption — {inp.bankRate.toFixed(2)}%</Label>
      <input type="range" min={1.5} max={4.5} step={0.05} value={inp.bankRate} onChange={num("bankRate")} className="w-full" />
    </div>
  );
}
