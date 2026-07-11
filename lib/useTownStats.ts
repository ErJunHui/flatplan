"use client";

// Client hook for /api/town-stats. Fetches once per session (module-level
// cache shared by the Town explorer and the drawer); `stats: null` means
// data.gov.sg was unreachable and callers should fall back to the bundled
// indicative numbers ("indicative (offline)" label).

import { useEffect, useState } from "react";
import type { GovTownStats } from "./townStats";

export interface TownStatsResult {
  stats: GovTownStats | null;
  asOf?: string;
  loading: boolean;
}

let cache: { stats: GovTownStats | null; asOf?: string } | null = null;
let inflight: Promise<{ stats: GovTownStats | null; asOf?: string }> | null = null;

export function useTownStats(): TownStatsResult {
  const [state, setState] = useState<TownStatsResult>(
    cache ? { ...cache, loading: false } : { stats: null, loading: true },
  );

  useEffect(() => {
    if (cache) return;
    inflight ??= fetch("/api/town-stats")
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const json = await res.json();
        return { stats: (json.stats ?? null) as GovTownStats | null, asOf: json.asOf as string };
      })
      .catch(() => ({ stats: null }));
    let alive = true;
    inflight.then((result) => {
      cache = result;
      if (alive) setState({ ...result, loading: false });
    });
    return () => {
      alive = false;
    };
  }, []);

  return state;
}
