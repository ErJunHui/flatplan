// Town dataset + flat-type info + ranking math, ported from the prototype's
// `towns()` / `ftInfo()` and the towns-ranking block of its render.
//
// Editorial fields (region, scores 0–10, notes, commute) are judgments and
// live only here. Medians ($ price, lease) are DATA: at runtime they come
// live from /api/town-stats (last 6 months islandwide, 12 for thin types) and
// are joined in via `townPricing()`. The price4…priceJ / lease numbers below
// are the bundled mid-2026 fallback used when data.gov.sg is unreachable —
// their presence flags also gate flat types in offline mode.

import type { FlatType } from './finance';
import { govTown } from './datagov';
import type { GovTownStats } from './townStats';

export interface Town {
  name: string;
  region: string;
  price4: number;
  price5: number;
  priceEA?: number;
  priceEM?: number;
  priceJ?: number;
  lease: number; // typical remaining lease, years
  mrt: number; // scores 0–10
  commute: number; // ~minutes to town
  schools: number;
  amenities: number;
  growth: number;
  note: string;
}

export interface FtInfo {
  label: string;
  short: string;
  key: 'price4' | 'price5' | 'priceEA' | 'priceEM' | 'priceJ';
  sqm: number; // typical size for the ~$/sqm approximation
}

export const FT_INFO: Record<FlatType, FtInfo> = {
  '4': { label: '4-room', short: '4-room', key: 'price4', sqm: 93 },
  '5': { label: '5-room', short: '5-room', key: 'price5', sqm: 113 },
  EA: { label: 'Exec Apartment', short: 'Exec Apt', key: 'priceEA', sqm: 145 },
  EM: { label: 'Exec Maisonette', short: 'Maisonette', key: 'priceEM', sqm: 147 },
  J: { label: 'Jumbo', short: 'Jumbo', key: 'priceJ', sqm: 160 },
};

export const FT_ORDER: FlatType[] = ['4', '5', 'EA', 'EM', 'J'];

// Indicative median resale, mid-2026. priceEA/priceEM/priceJ omitted where a
// town has no real stock of that type. Scores 0–10.
export const TOWNS: Town[] = [
  { name: 'Queenstown', region: 'Central fringe', price4: 1050000, price5: 1230000, lease: 70, mrt: 9, commute: 15, schools: 7, amenities: 8, growth: 8, note: 'Blue-chip location; many newer flats push past $1M' },
  { name: 'Toa Payoh', region: 'Central fringe', price4: 860000, price5: 1000000, priceEM: 1150000, lease: 62, mrt: 9, commute: 10, schools: 8, amenities: 9, growth: 7, note: 'Superb hawkers & connectivity; watch older leases' },
  { name: 'Kallang–Whampoa', region: 'Central fringe', price4: 920000, price5: 1080000, lease: 68, mrt: 8, commute: 8, schools: 6, amenities: 8, growth: 8, note: 'Closest to Bugis; Kallang River rejuvenation ongoing' },
  { name: 'Bishan', region: 'Central', price4: 900000, price5: 1060000, priceEA: 1230000, priceEM: 1280000, lease: 65, mrt: 9, commute: 12, schools: 9, amenities: 7, growth: 6, note: 'School magnet (1km radius battles are real)' },
  { name: 'Ang Mo Kio', region: 'North-east', price4: 800000, price5: 950000, priceEA: 1020000, priceEM: 1080000, priceJ: 950000, lease: 60, mrt: 8, commute: 14, schools: 8, amenities: 8, growth: 7, note: 'Cross Island Line interchange coming' },
  { name: 'Clementi', region: 'West', price4: 850000, price5: 990000, priceEA: 1080000, priceEM: 1120000, lease: 63, mrt: 8, commute: 20, schools: 9, amenities: 8, growth: 7, note: 'Strong schools; near one-north & NUS jobs' },
  { name: 'Bukit Batok', region: 'West', price4: 660000, price5: 780000, priceEA: 930000, priceEM: 960000, lease: 68, mrt: 6, commute: 26, schools: 6, amenities: 6, growth: 6, note: 'Value pick; Jurong Region Line will help' },
  { name: 'Jurong East', region: 'West', price4: 700000, price5: 830000, priceEA: 940000, priceEM: 970000, lease: 66, mrt: 8, commute: 25, schools: 6, amenities: 7, growth: 9, note: 'Jurong Lake District — biggest hub outside CBD' },
  { name: 'Jurong West', region: 'West', price4: 620000, price5: 720000, priceEA: 860000, priceEM: 890000, priceJ: 780000, lease: 70, mrt: 5, commute: 32, schools: 6, amenities: 6, growth: 7, note: 'Cheapest west entry; JRL improves rail coverage' },
  { name: 'Woodlands', region: 'North', price4: 640000, price5: 730000, priceEA: 840000, priceEM: 860000, priceJ: 800000, lease: 74, mrt: 6, commute: 32, schools: 6, amenities: 6, growth: 8, note: 'Woodlands Regional Centre + RTS Link to JB (2027)' },
  { name: 'Yishun', region: 'North', price4: 620000, price5: 720000, priceEA: 870000, priceEM: 890000, priceJ: 850000, lease: 72, mrt: 6, commute: 28, schools: 6, amenities: 7, growth: 6, note: 'Long lease runway for the price; good parks' },
  { name: 'Sembawang', region: 'North', price4: 600000, price5: 690000, priceEA: 900000, lease: 80, mrt: 5, commute: 34, schools: 5, amenities: 5, growth: 6, note: 'Youngest flats & longest leases at the lowest cost' },
  { name: 'Tampines', region: 'East', price4: 700000, price5: 840000, priceEA: 1010000, priceEM: 1050000, priceJ: 900000, lease: 67, mrt: 8, commute: 26, schools: 8, amenities: 9, growth: 7, note: 'East regional hub; EWL + DTL, Cross Island Line coming' },
  { name: 'Bedok', region: 'East', price4: 680000, price5: 820000, priceEA: 970000, priceEM: 1000000, priceJ: 880000, lease: 61, mrt: 7, commute: 22, schools: 7, amenities: 8, growth: 6, note: 'Mature east estate; great food, older leases common' },
  { name: 'Pasir Ris', region: 'East', price4: 660000, price5: 780000, priceEA: 960000, priceEM: 990000, lease: 73, mrt: 6, commute: 32, schools: 6, amenities: 6, growth: 7, note: 'Beach & parks; Cross Island Line will cut commutes' },
  { name: 'Sengkang', region: 'North-east', price4: 640000, price5: 730000, priceEA: 980000, lease: 84, mrt: 7, commute: 30, schools: 6, amenities: 7, growth: 7, note: 'Young flats, long leases; LRT feeds the NEL' },
  { name: 'Punggol', region: 'North-east', price4: 650000, price5: 740000, lease: 87, mrt: 7, commute: 32, schools: 6, amenities: 7, growth: 8, note: 'Longest leases islandwide; Punggol Digital District jobs' },
  { name: 'Hougang', region: 'North-east', price4: 660000, price5: 790000, priceEA: 960000, priceEM: 1000000, priceJ: 890000, lease: 67, mrt: 7, commute: 24, schools: 7, amenities: 7, growth: 7, note: 'Cross Island Line interchange coming' },
  { name: 'Serangoon', region: 'North-east', price4: 750000, price5: 880000, priceEA: 990000, priceEM: 1030000, lease: 64, mrt: 8, commute: 18, schools: 8, amenities: 8, growth: 6, note: 'NEX + NEL/CCL interchange; strong schools nearby' },
  { name: 'Bukit Merah', region: 'Central fringe', price4: 880000, price5: 1050000, lease: 62, mrt: 8, commute: 12, schools: 7, amenities: 8, growth: 7, note: 'City-fringe value vs Queenstown; Greater Southern Waterfront upside' },
  { name: 'Bukit Panjang', region: 'West', price4: 600000, price5: 700000, priceEA: 870000, priceEM: 900000, lease: 71, mrt: 6, commute: 34, schools: 6, amenities: 6, growth: 5, note: 'DTL terminus + LRT; quiet and green' },
  { name: 'Choa Chu Kang', region: 'West', price4: 620000, price5: 700000, priceEA: 860000, priceEM: 890000, lease: 71, mrt: 6, commute: 34, schools: 6, amenities: 6, growth: 6, note: 'Value pick; Jurong Region Line adds coverage' },
  { name: 'Geylang', region: 'Central fringe', price4: 750000, price5: 880000, lease: 61, mrt: 8, commute: 12, schools: 6, amenities: 8, growth: 7, note: 'Underrated city-fringe; Paya Lebar hub next door' },
  { name: 'Marine Parade', region: 'East coast', price4: 800000, price5: 950000, lease: 57, mrt: 7, commute: 18, schools: 7, amenities: 8, growth: 6, note: 'TEL finally on the doorstep; watch shorter leases' },
  { name: 'Central Area', region: 'Central', price4: 1100000, price5: 1300000, lease: 64, mrt: 10, commute: 5, schools: 6, amenities: 9, growth: 7, note: 'City living; scarce supply, premium pricing' },
  { name: 'Bukit Timah', region: 'Central', price4: 850000, price5: 1000000, priceEM: 1150000, lease: 60, mrt: 7, commute: 16, schools: 9, amenities: 6, growth: 5, note: 'Tiny HDB supply; elite school belt' },
];

export interface Weights {
  value: number;
  mrt: number;
  lease: number;
  schools: number;
  amenities: number;
  growth: number;
}

/** Below this many sales in the stats window a town × type combo is hidden. */
export const MIN_SALES = 5;

export interface TownPricing {
  price: number; // median resale price (live or fallback)
  psm: number; // median $/sqm (live) or price ÷ typical sqm (fallback)
  lease: number; // median remaining lease years (live) or typical (fallback)
  live: boolean;
  n?: number; // sales count in the stats window (live only)
}

/**
 * Effective medians for a town × flat type. With live stats, combos under
 * MIN_SALES are treated as having no real stock (replaces the hand-maintained
 * priceEA/priceEM/priceJ presence flags); offline, the bundled numbers apply.
 * Returns null when the combo should be hidden.
 */
export function townPricing(
  t: Town,
  ft: FlatType,
  stats?: GovTownStats | null,
): TownPricing | null {
  const fti = FT_INFO[ft];
  if (stats) {
    const s = stats[govTown(t.name)]?.[ft];
    if (!s || s.n < MIN_SALES || !s.price) return null;
    return { price: s.price, psm: s.psm, lease: s.lease || t.lease, live: true, n: s.n };
  }
  const price = t[fti.key];
  if (!price) return null;
  return { price, psm: price / fti.sqm, lease: t.lease, live: false };
}

export interface ScoredTown extends Town {
  price: number;
  psm: number;
  liveN?: number; // sales count when live stats are in play
  raw: number; // weighted score, 0–1
  rank: number; // 0-based, best first
}

export interface RankResult {
  scored: ScoredTown[]; // dataset order (stable for animation), rank assigned
  missing: Town[]; // no real stock of the selected flat type
}

/**
 * Weighted town ranking. Price value and lease runway are min–max normalised
 * across the towns that have the selected flat type; the four 0–10 scores are
 * divided by 10. Weighted mean over the (possibly zero-sum) slider weights.
 * Pass live `stats` from /api/town-stats to rank on live medians.
 */
export function rankTowns(
  w: Weights,
  ft: FlatType,
  stats?: GovTownStats | null,
): RankResult {
  const priced = TOWNS.map((t) => ({ t, p: townPricing(t, ft, stats) }));
  const avail = priced.filter((x) => x.p) as { t: Town; p: TownPricing }[];
  const missing = priced.filter((x) => !x.p).map((x) => x.t);
  const prices = avail.map((x) => x.p.price);
  const pMin = Math.min(...prices);
  const pMax = Math.max(...prices);
  const lMin = Math.min(...avail.map((x) => x.p.lease));
  const lMax = Math.max(...avail.map((x) => x.p.lease));
  const wSum = w.value + w.mrt + w.lease + w.schools + w.amenities + w.growth || 1;

  const scored = avail.map(({ t, p }) => {
    const price = p.price;
    const nValue = 1 - (price - pMin) / (pMax - pMin || 1);
    const nLease = (p.lease - lMin) / (lMax - lMin || 1);
    const raw =
      (w.value * nValue +
        w.mrt * (t.mrt / 10) +
        w.lease * nLease +
        w.schools * (t.schools / 10) +
        w.amenities * (t.amenities / 10) +
        w.growth * (t.growth / 10)) /
      wSum;
    return { ...t, price, psm: p.psm, lease: p.lease, liveN: p.n, raw, rank: 0 };
  });

  [...scored].sort((a, b) => b.raw - a.raw).forEach((t, i) => {
    t.rank = i;
  });

  return { scored, missing };
}
