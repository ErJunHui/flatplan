"use client";

import { createPortal } from "react-dom";
import { usePlanner } from "@/store/usePlanner";

export function CompareBar() {
  const { compare, cmpOpen, removeCompare, setCmpOpen } = usePlanner();
  if (compare.length === 0 || cmpOpen) return null;

  // Portal: the tab panel's fadeUp animation leaves a transform on the
  // wrapper, which would otherwise re-anchor this fixed bar to the panel.
  return createPortal(
    <div className="fixed bottom-[18px] left-1/2 z-45 flex max-w-[92vw] -translate-x-1/2 flex-wrap items-center gap-2.5 rounded-[14px] bg-ink px-3.5 py-2.5 text-dark-text shadow-[0_8px_30px_rgba(0,0,0,.25)]">
      {compare.map((name) => (
        <span
          key={name}
          className="flex items-center gap-1.5 rounded-[20px] bg-dark-divider py-[5px] pl-3 pr-1.5 text-[13px] font-semibold"
        >
          {name}
          <button
            onClick={() => removeCompare(name)}
            className="h-[18px] w-[18px] cursor-pointer rounded-full border-none bg-dark-outline text-[11px] leading-none text-dark-text"
          >
            ×
          </button>
        </span>
      ))}
      <button
        onClick={() => setCmpOpen(true)}
        className="cursor-pointer rounded-[9px] border-none bg-accent px-4 py-2 text-[13px] font-bold text-white"
      >
        Compare {compare.length} →
      </button>
    </div>,
    document.body,
  );
}
