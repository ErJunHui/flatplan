export type TabId = "plan" | "towns" | "shortlist" | "process" | "policies";

const TABS: { id: TabId; label: string }[] = [
  { id: "plan", label: "1 · Budget & grants" },
  { id: "towns", label: "2 · Town explorer" },
  { id: "shortlist", label: "3 · My shortlist" },
  { id: "process", label: "4 · The process" },
  { id: "policies", label: "5 · Rules & policies" },
];

export function TabNav({
  active,
  onChange,
}: {
  active: TabId;
  onChange: (id: TabId) => void;
}) {
  return (
    <nav className="-mb-px mt-7 flex flex-wrap gap-1.5 border-b border-rule">
      {TABS.map((t) => {
        const isActive = t.id === active;
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`cursor-pointer border-b-2 px-[18px] py-3 text-[15px] ${
              isActive
                ? "border-accent font-bold text-ink"
                : "border-transparent font-normal text-muted"
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </nav>
  );
}
