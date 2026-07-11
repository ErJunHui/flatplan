// Phase 4b: islandwide town × flat-type medians computed from raw data.gov.sg
// records. Pure functions — the /api/town-stats route feeds these the last 12
// months of transactions. 4-room/5-room medians use a 6-month window; thin
// types (EA/EM/Jumbo) widen to 12 months so a handful of sales can't swing
// the median. Grouping applies the same Executive→EA/EM flat_model split and
// "Adjoined flat"→Jumbo mapping as the transactions drawer.

import type { FlatType } from './finance';
import { leaseYears, median, psmOf, type ResaleRecord } from './datagov';

export interface TownFtStats {
  price: number; // median resale price
  psm: number; // median $/sqm
  lease: number; // median remaining lease, whole years
  n: number; // transaction count in the window
}

/** Keyed by dataset town name (UPPERCASE), then flat type. */
export type GovTownStats = Record<string, Partial<Record<FlatType, TownFtStats>>>;

export const WIDE_WINDOW_TYPES: FlatType[] = ['EA', 'EM', 'J'];

/** 'YYYY-MM' cutoff `monthsBack` months before `now`. */
export function monthCutoff(now: Date, monthsBack: number): string {
  const d = new Date(now);
  d.setMonth(d.getMonth() - monthsBack);
  return d.toISOString().slice(0, 7);
}

/** Flat types a record counts toward (a jumbo row also counts as EA/5-room etc.). */
export function recordFlatTypes(r: ResaleRecord): FlatType[] {
  const types: FlatType[] = [];
  const raw = String(r.flat_type || '');
  if (raw === '4 ROOM') types.push('4');
  else if (raw === '5 ROOM') types.push('5');
  else if (raw === 'EXECUTIVE') types.push(/maisonette/i.test(r.flat_model || '') ? 'EM' : 'EA');
  if (r.flat_model === 'Adjoined flat') types.push('J');
  return types;
}

export function computeTownStats(records: ResaleRecord[], now: Date = new Date()): GovTownStats {
  const c6 = monthCutoff(now, 6);
  const c12 = monthCutoff(now, 12);
  const groups: Record<string, Partial<Record<FlatType, ResaleRecord[]>>> = {};

  for (const r of records) {
    const town = String(r.town || '');
    const m = String(r.month || '');
    if (!town || m < c12) continue;
    for (const ft of recordFlatTypes(r)) {
      if (!WIDE_WINDOW_TYPES.includes(ft) && m < c6) continue;
      ((groups[town] ??= {})[ft] ??= []).push(r);
    }
  }

  const out: GovTownStats = {};
  for (const [town, byFt] of Object.entries(groups)) {
    out[town] = {};
    for (const [ft, rows] of Object.entries(byFt) as [FlatType, ResaleRecord[]][]) {
      out[town][ft] = {
        price: median(rows.map((r) => parseFloat(r.resale_price || '')).filter((n) => !isNaN(n))),
        psm: Math.round(median(rows.map(psmOf).filter(Boolean))),
        lease: median(rows.map(leaseYears).filter(Boolean)),
        n: rows.length,
      };
    }
  }
  return out;
}
