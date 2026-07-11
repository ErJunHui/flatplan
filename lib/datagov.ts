// Shared helpers for the data.gov.sg HDB resale transactions dataset, ported
// verbatim from the prototype's `govTown()` / `ftApiFilters()` / `ftRowMatch()`
// and its inline row parsers. Used by both API routes and the drawer analytics.

import type { FlatType } from './finance';

export const RESALE_RESOURCE_ID = 'd_8b84c4ee58e3cfc0ece0d773c8ca6abc';

/** Raw record shape from datastore_search (all fields are strings). */
export interface ResaleRecord {
  month: string; // 'YYYY-MM'
  town?: string;
  flat_type?: string;
  block?: string;
  street_name?: string;
  storey_range?: string;
  floor_area_sqm?: string;
  flat_model?: string;
  remaining_lease?: string;
  resale_price?: string;
}

/** App town name → dataset town name (UPPERCASE; Kallang–Whampoa is special). */
export function govTown(name: string): string {
  if (name === 'Kallang–Whampoa') return 'KALLANG/WHAMPOA';
  return name.toUpperCase();
}

/** datastore_search exact-match filters for a flat type (+ optional town). */
export function ftApiFilters(
  ft: FlatType,
  townName?: string,
): Record<string, string> {
  const f: Record<string, string> = {};
  if (townName) f.town = govTown(townName);
  if (ft === '4') f.flat_type = '4 ROOM';
  else if (ft === '5') f.flat_type = '5 ROOM';
  else if (ft === 'J') f.flat_model = 'Adjoined flat';
  else f.flat_type = 'EXECUTIVE';
  return f;
}

/** Client-side split of EXECUTIVE rows into EA / EM by flat_model. */
export function ftRowMatch(ft: FlatType, r: ResaleRecord): boolean {
  if (ft === 'EM') return /maisonette/i.test(r.flat_model || '');
  if (ft === 'EA') return !/maisonette/i.test(r.flat_model || '');
  return true;
}

/** Remaining lease in whole years, e.g. "61 years 04 months" → 61. */
export function leaseYears(r: ResaleRecord): number {
  const m = String(r.remaining_lease || '').match(/(\d+)/);
  return m ? parseInt(m[1]) : 0;
}

/** Geocoding cache key for a record's address, e.g. "466 CLEMENTI AVE 1". */
export function addrKey(r: ResaleRecord): string {
  return ((r.block || '') + ' ' + (r.street_name || '')).toUpperCase();
}

/** Price per sqm for a record; 0 when unparseable. */
export function psmOf(r: ResaleRecord): number {
  const p = parseFloat(r.resale_price || '') || 0;
  const s = parseFloat(r.floor_area_sqm || '') || 0;
  return s ? p / s : 0;
}

/** Median as computed by the prototype: sorted, element at floor(n/2). */
export function median(arr: number[]): number {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}
