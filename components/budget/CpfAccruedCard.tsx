"use client";

import { Kicker } from "@/components/Kicker";
import { usePlanner } from "@/store/usePlanner";
import { fmt, type CpfProjectionResult } from "@/lib/finance";

export function CpfAccruedCard({ projection }: { projection: CpfProjectionResult }) {
  const { cpfYears, cpfPay, setCpfYears, setCpfPay } = usePlanner();

  return (
    <div className="rounded-xl border border-card-border bg-card p-[22px]">
      <Kicker>CPF accrued interest — the hidden cost when you sell</Kicker>
      <div className="mt-4 grid grid-cols-[230px_1fr] gap-6">
        <div>
          <label className="mb-1 block text-[13px] font-semibold">
            If you sell after — {cpfYears} years
          </label>
          <input
            type="range"
            min={1}
            max={35}
            step={1}
            value={cpfYears}
            onChange={(e) => setCpfYears(parseInt(e.target.value))}
            className="w-full"
          />
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              checked={cpfPay}
              onChange={(e) => setCpfPay(e.target.checked)}
            />
            Monthly instalments paid from CPF
          </label>
        </div>
        <div className="flex flex-wrap gap-[26px]">
          <div>
            <div className="text-xs text-muted">CPF + grants at purchase</div>
            <div className="text-lg font-semibold">{fmt(projection.cpfLump)}</div>
          </div>
          {cpfPay && (
            <div>
              <div className="text-xs text-muted">Instalments over {cpfYears} yrs</div>
              <div className="text-lg font-semibold">{fmt(projection.instTotal)}</div>
            </div>
          )}
          <div>
            <div className="text-xs text-muted">Accrued interest @ 2.5%</div>
            <div className="text-lg font-bold text-accent">{fmt(projection.cpfAccrued)}</div>
          </div>
          <div>
            <div className="text-xs text-muted">Total refund to CPF on sale</div>
            <div className="text-lg font-bold">{fmt(projection.cpfRefund)}</div>
          </div>
        </div>
      </div>
      <div className="mt-3.5 text-xs leading-[1.6] text-muted">
        Every CPF dollar used (including grants) must be refunded to your CPF
        with 2.5% compounded interest when you sell. It&apos;s still your money
        — but it comes out of the sale proceeds before cash, so it shrinks what
        you walk away with for the next purchase. Instalment estimate uses your
        monthly repayment at max buying power.
      </div>
    </div>
  );
}
