"use client";

import { usePlanner } from "@/store/usePlanner";
import { cashflow, computeBudget, cpfProjection } from "@/lib/finance";
import { InputsCard } from "./InputsCard";
import { GrantsCard } from "./GrantsCard";
import { BuyingPowerCard } from "./BuyingPowerCard";
import { LoanCards } from "./LoanCards";
import { CpfAccruedCard } from "./CpfAccruedCard";
import { CashflowCard } from "./CashflowCard";

export function BudgetTab() {
  const { inp, budgetMode, customBudget, cpfYears, cpfPay } = usePlanner();

  const budget = computeBudget(inp);
  const effBudget = budgetMode === "custom" ? customBudget || budget.maxP : budget.maxP;
  const projection = cpfProjection({
    cpfLump: inp.cpf + budget.grants,
    years: cpfYears,
    pmt: budget.pmtAtMax,
    payYears: budget.betterYears,
    payFromCpf: cpfPay,
  });
  const cf = cashflow({
    effBudget,
    loanCeil: budget.hdbIsBetter ? budget.hdbLoanCeil : budget.bankLoanCeil,
    ratePct: budget.betterRate,
    years: budget.betterYears,
    flatType: inp.flatType,
    income: inp.income,
  });

  return (
    <div className="grid grid-cols-[340px_1fr] gap-6">
      <div className="flex flex-col gap-4">
        <InputsCard />
        <GrantsCard budget={budget} />
      </div>

      <div className="flex flex-col gap-5">
        <BuyingPowerCard budget={budget} effBudget={effBudget} />
        <LoanCards budget={budget} bankRate={inp.bankRate} />
        <CpfAccruedCard projection={projection} />
        <CashflowCard
          cf={cf}
          effBudget={effBudget}
          betterRoute={budget.hdbIsBetter ? "HDB loan" : "bank loan"}
        />
        <div className="rounded-xl bg-beige px-[22px] py-[18px] text-[13px] leading-[1.65] text-body">
          <strong>Worth knowing:</strong> MSR caps your mortgage at 30% of gross
          income and TDSR at 55% including other debts — whichever binds first.
          Any amount paid above the flat&apos;s official valuation (COV) must be
          in cash. If the remaining lease doesn&apos;t cover the youngest buyer
          to age 95, CPF usage and LTV are pro-rated — that&apos;s why very old
          flats strain financing.
        </div>
      </div>
    </div>
  );
}
