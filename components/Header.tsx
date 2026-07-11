import { TabNav, type TabId } from "@/components/TabNav";

export function Header({
  active,
  onChange,
  onShare,
}: {
  active: TabId;
  onChange: (id: TabId) => void;
  onShare: () => void;
}) {
  return (
    <header className="mx-auto max-w-[1120px] px-7 pt-9">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="h-3 w-3 rounded-[2px] bg-accent" />
            <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-muted">
              HDB resale planner
            </span>
          </div>
          <h1 className="mt-2.5 font-serif text-[44px] font-normal leading-[1.05]">
            Flatplan
          </h1>
        </div>

        <div className="flex flex-col items-end gap-2.5">
          <div className="max-w-[340px] text-right text-[13px] text-muted">
            First-timer couple · budget guide S$1.0M · figures indicative of
            mid-2026 resale market
          </div>
          <button
            onClick={onShare}
            className="cursor-pointer rounded-[9px] bg-ink px-4 py-[9px] text-[13px] font-bold text-white transition-colors hover:bg-dark-divider"
          >
            ↗ Share summary
          </button>
        </div>
      </div>

      <TabNav active={active} onChange={onChange} />
    </header>
  );
}
