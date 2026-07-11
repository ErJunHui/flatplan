// Transactions-drawer analytics, ported verbatim from the prototype's render
// block ("transactions drawer (with size filter)", "price trend", "lease decay
// + storey analytics", "COV helper"). Pure functions — unit-tested before the
// drawer UI consumes them. Colors are returned as hex strings because they are
// data-driven (the prototype inlines them the same way).

import { fmt, fmtK, type FlatType } from './finance';
import { leaseYears, median, psmOf, type ResaleRecord } from './datagov';
import { mrtWalkLabel } from './stations';

// ---------- size filter ----------

export const SIZE_DEFS = [
  { key: 'all', label: 'All sizes', min: 0, max: 9999 },
  { key: 's', label: '< 90 sqm', min: 0, max: 89 },
  { key: 'm', label: '90–110', min: 90, max: 110 },
  { key: 'l', label: '111–140', min: 111, max: 140 },
  { key: 'xl', label: '140+', min: 141, max: 9999 },
] as const;

export type SizeKey = (typeof SIZE_DEFS)[number]['key'];

export interface DrawerStats {
  fltRows: ResaleRecord[]; // rows in the selected size range (list shows these)
  statsCount: number; // rows the medians were computed over
  txMedian: number;
  txPsm: number;
  sizeEmpty: boolean; // selected range has no sales → stats fell back to all
  countLabel: string;
}

/** Size-filtered rows + medians; stats fall back to all sizes when the range is empty. */
export function drawerStats(rows: ResaleRecord[], sizeKey: SizeKey): DrawerStats {
  const def = SIZE_DEFS.find((d) => d.key === sizeKey) ?? SIZE_DEFS[0];
  const fltRows = rows.filter((r) => {
    const s = Math.round(parseFloat(r.floor_area_sqm || '') || 0);
    return s >= def.min && s <= def.max;
  });
  const statsRows = fltRows.length ? fltRows : rows;
  const txMedian = median(
    statsRows.map((r) => parseFloat(r.resale_price || '')).filter((n) => !isNaN(n)),
  );
  const txPsm = median(statsRows.map(psmOf).filter(Boolean));
  return {
    fltRows,
    statsCount: statsRows.length,
    txMedian,
    txPsm,
    sizeEmpty: sizeKey !== 'all' && rows.length > 0 && fltRows.length === 0,
    countLabel:
      'median of ' + statsRows.length + ' registered sales' +
      (sizeKey !== 'all' && fltRows.length ? ' · ' + def.label : ''),
  };
}

/** "$Xk above/below the app's indicative median" side note ('' when equal/unknown). */
export function vsIndicativeNote(txMedian: number, indicative: number): string {
  const txDelta = txMedian && indicative ? txMedian - indicative : 0;
  if (txDelta === 0) return '';
  return (
    (txDelta > 0 ? fmtK(Math.abs(txDelta)) + ' above' : fmtK(Math.abs(txDelta)) + ' below') +
    " the app's indicative median"
  );
}

// ---------- sales list rows ----------

export interface SaleRowView {
  addr: string;
  month: string;
  storey: string;
  sqm: number;
  psmFmt: string;
  leaseLeft: string;
  priceFmt: string;
  priceColor: string;
  modelNote: string;
}

export function saleRowView(r: ResaleRecord, ft: FlatType, effBudget: number): SaleRowView {
  const p = parseFloat(r.resale_price || '') || 0;
  const leaseM = String(r.remaining_lease || '').match(/(\d+)\s*year/);
  const sqmVal = Math.round(parseFloat(r.floor_area_sqm || '') || 0);
  return {
    addr: 'Blk ' + r.block + ' ' + String(r.street_name || '').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()),
    month: String(r.month || ''),
    storey: r.storey_range ? String(r.storey_range).toLowerCase().replace(' to ', '–') : '—',
    sqm: sqmVal,
    psmFmt: sqmVal ? '$' + Math.round(p / sqmVal).toLocaleString('en-SG') + '/sqm' : '',
    leaseLeft: leaseM ? leaseM[1] + ' yrs' : String(r.remaining_lease || '—'),
    priceFmt: fmt(p),
    priceColor: p > effBudget ? '#B0543F' : '#1A1D1F',
    modelNote:
      (ft === 'EA' || ft === 'EM' || ft === 'J') && r.flat_model ? ' · ' + r.flat_model : '',
  };
}

// ---------- map points ----------

export interface GeoPoint {
  lat: number;
  lng: number;
}

/** Price-pill bucket color: ≤$700k green · ≤$850k amber · ≤$1M red · >$1M ink. */
export function bucketColor(p: number): string {
  return p > 1000000 ? '#1A1D1F' : p > 850000 ? '#C8402F' : p > 700000 ? '#B07A1F' : '#2E7D46';
}

export interface SalePoint {
  lat: number;
  lng: number;
  price: number;
  priceFmt: string;
  color: string;
  addr: string;
  detail: string; // "month · storey · sqm"
  mrt: string; // "~X min walk → Y MRT" or ''
}

/** Map pill + popup view-model for one geocoded sale. */
export function salePointView(r: ResaleRecord, geo: GeoPoint): SalePoint {
  const price = parseFloat(r.resale_price || '') || 0;
  return {
    lat: geo.lat,
    lng: geo.lng,
    price,
    priceFmt: fmtK(price),
    color: bucketColor(price),
    addr: 'Blk ' + r.block + ' ' + r.street_name,
    detail:
      r.month + ' · storey ' + r.storey_range + ' · ' +
      Math.round(parseFloat(r.floor_area_sqm || '') || 0) + ' sqm',
    mrt: mrtWalkLabel(geo.lat, geo.lng),
  };
}

// ---------- price trend (last 3 years) ----------

/** 'YYYY-MM' cutoff 36 months before `now`. */
export function trendCutoff(now: Date = new Date()): string {
  const cutoff = new Date(now);
  cutoff.setMonth(cutoff.getMonth() - 36);
  return cutoff.toISOString().slice(0, 7);
}

export interface TrendResult {
  ready: boolean; // ≥ 8 months of data
  pts: string; // polyline points
  area: string; // area-fill path
  changeFmt: string;
  changeColor: string;
  loFmt: string;
  hiFmt: string;
  fromLabel: string;
  toLabel: string;
  yTicks: { y: number; label: string }[]; // clean price gridlines, ascending value
  xTicks: { x: number; label: string }[]; // January positions, year labels
}

/** Clean tick step for a value span — 1/2/5×10ⁿ, targeting 2–3 gridlines. */
function niceStep(span: number): number {
  const raw = span / 3;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  return mag * (norm > 5 ? 10 : norm > 2 ? 5 : norm > 1 ? 2 : 1);
}

export function computeTrend(rows: ResaleRecord[], cutoffStr: string): TrendResult {
  const byMonth: Record<string, number[]> = {};
  for (const r of rows) {
    const m = String(r.month || '');
    if (m < cutoffStr) continue;
    (byMonth[m] = byMonth[m] || []).push(parseFloat(r.resale_price || '') || 0);
  }
  const trMonths = Object.keys(byMonth).sort();
  const trMedians = trMonths.map((m) => median(byMonth[m]));
  const trSmooth = trMedians.map((v, i) => {
    const win = trMedians.slice(Math.max(0, i - 1), Math.min(trMedians.length, i + 2));
    return win.reduce((s, x) => s + x, 0) / win.length;
  });
  const ready = trMonths.length >= 8;
  let pts = '', area = '', changeFmt = '', changeColor = '#6B6459', lo = 0, hi = 0;
  const yTicks: { y: number; label: string }[] = [];
  const xTicks: { x: number; label: string }[] = [];
  if (ready) {
    lo = Math.min(...trSmooth);
    hi = Math.max(...trSmooth);
    const span = hi - lo || 1;
    const pxX = (i: number) => 6 + (i / (trSmooth.length - 1)) * 388;
    const pxY = (v: number) => 110 - ((v - lo) / span) * 96;
    pts = trSmooth.map((v, i) => pxX(i).toFixed(1) + ',' + pxY(v).toFixed(1)).join(' ');
    area = 'M' + trSmooth.map((v, i) => pxX(i).toFixed(1) + ' ' + pxY(v).toFixed(1)).join(' L') + ' L394 114 L6 114 Z';
    const chg = ((trSmooth[trSmooth.length - 1] - trSmooth[0]) / trSmooth[0]) * 100;
    changeFmt = (chg >= 0 ? '+' : '') + chg.toFixed(1) + '% over 3 yrs';
    changeColor = chg > 1 ? '#B0543F' : chg < -1 ? '#2E7D46' : '#6B6459';
    if (hi - lo >= 2000) { // flat series → labels would repeat after $k rounding
      const step = niceStep(hi - lo);
      for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
        yTicks.push({ y: pxY(v), label: fmtK(v) });
      }
    }
    trMonths.forEach((m, i) => {
      const x = pxX(i);
      // years only, culled where the from/to month labels sit at the edges
      if (m.endsWith('-01') && x >= 70 && x <= 330) xTicks.push({ x, label: m.slice(0, 4) });
    });
  }
  return {
    ready,
    pts,
    area,
    changeFmt,
    changeColor,
    loFmt: fmtK(lo),
    hiFmt: fmtK(hi),
    fromLabel: trMonths[0] || '',
    toLabel: trMonths[trMonths.length - 1] || '',
    yTicks,
    xTicks,
  };
}

/** The 3-yr analytics dataset shared by the lease-decay and storey cards. */
export function analyticsRows(rows: ResaleRecord[], cutoffStr: string): ResaleRecord[] {
  return rows.filter((r) => String(r.month || '') >= cutoffStr);
}

// ---------- lease decay ----------

export interface LeaseBar {
  label: string;
  n: string; // "N sales"
  psmFmt: string;
  pct: number; // bar width, % of max
}

export interface LeaseDecayResult {
  bars: LeaseBar[];
  ready: boolean;
  impact: string; // OLS regression sentence
  nLabel: string; // "N sales · 3 yrs"
}

const LEASE_BUCKETS: [number, number, string][] = [
  [40, 59, '< 60 yrs'],
  [60, 69, '60–69'],
  [70, 79, '70–79'],
  [80, 89, '80–89'],
  [90, 99, '90+ yrs'],
];

export function computeLeaseDecay(anRows: ResaleRecord[]): LeaseDecayResult {
  const barsRaw = LEASE_BUCKETS.map(([lo, hi, label]) => {
    const vals = anRows
      .filter((r) => { const y = leaseYears(r); return y >= lo && y <= hi; })
      .map(psmOf)
      .filter(Boolean);
    return { label, n: vals.length, psm: median(vals) };
  }).filter((b) => b.n >= 5);
  const maxPsm = Math.max(...barsRaw.map((b) => b.psm), 1);
  const bars = barsRaw.map((b) => ({
    label: b.label,
    n: b.n + ' sales',
    psmFmt: '$' + Math.round(b.psm).toLocaleString('en-SG'),
    pct: Math.round((b.psm / maxPsm) * 100),
  }));
  const regPts = anRows
    .map((r) => [leaseYears(r), psmOf(r)] as [number, number])
    .filter((p) => p[0] > 0 && p[1] > 0);
  let impact = '';
  if (regPts.length >= 30 && barsRaw.length >= 2) {
    const rn = regPts.length;
    const mx = regPts.reduce((s, p) => s + p[0], 0) / rn;
    const my = regPts.reduce((s, p) => s + p[1], 0) / rn;
    let num = 0, den = 0;
    regPts.forEach(([x, y]) => { num += (x - mx) * (y - my); den += (x - mx) * (x - mx); });
    const slope = den ? num / den : 0;
    const per10 = slope * 10;
    const pct10 = my ? (per10 / my) * 100 : 0;
    impact = slope > 0
      ? 'Across ' + rn + ' sales in the last 3 years, every extra 10 years of lease adds roughly $' + Math.round(per10).toLocaleString('en-SG') + '/sqm (≈' + pct10.toFixed(1) + '%) in this town. Longer-lease flats are also newer builds — part of the gap is age and layout, not lease alone.'
      : 'Lease length shows no clear price effect in this town’s recent ' + rn + ' sales — storey, model and condition dominate at this sample size.';
  }
  return {
    bars,
    ready: bars.length >= 2 && !!impact,
    impact,
    nLabel: regPts.length ? regPts.length + ' sales · 3 yrs' : '',
  };
}

// ---------- price by storey ----------

export interface StoreyBar {
  label: string;
  n: string; // "N sales"
  pct: number; // bar width, % of max
  priceFmt: string;
  delta: string; // "+X.X%" vs town median $/sqm
  deltaColor: string;
}

const STOREY_BANDS: [number, number, string][] = [
  [1, 3, '01–03'],
  [4, 6, '04–06'],
  [7, 9, '07–09'],
  [10, 12, '10–12'],
  [13, 15, '13–15'],
  [16, 99, '16+'],
];

export function computeStoreyBars(anRows: ResaleRecord[]): { bars: StoreyBar[]; ready: boolean } {
  const storeyOf = (r: ResaleRecord) => {
    const m = String(r.storey_range || '').match(/(\d+)/);
    return m ? parseInt(m[1]) : 0;
  };
  const allPsmMed = median(anRows.map(psmOf).filter(Boolean));
  const barsRaw = STOREY_BANDS.map(([lo, hi, label]) => {
    const rs = anRows.filter((r) => { const s2 = storeyOf(r); return s2 >= lo && s2 <= hi; });
    return {
      label,
      n: rs.length,
      psm: median(rs.map(psmOf).filter(Boolean)),
      price: median(rs.map((r) => parseFloat(r.resale_price || '') || 0).filter(Boolean)),
    };
  }).filter((b) => b.n >= 5);
  const maxPsm = Math.max(...barsRaw.map((b) => b.psm), 1);
  const bars = barsRaw.map((b) => {
    const d = allPsmMed ? ((b.psm - allPsmMed) / allPsmMed) * 100 : 0;
    return {
      label: b.label,
      n: b.n + ' sales',
      pct: Math.round((b.psm / maxPsm) * 100),
      priceFmt: fmtK(b.price),
      delta: (d >= 0 ? '+' : '') + d.toFixed(1) + '%',
      deltaColor: d > 1 ? '#B0543F' : d < -1 ? '#2E7D46' : '#8C8474',
    };
  });
  return { bars, ready: bars.length >= 2 };
}

// ---------- COV & offer helper ----------

export interface CovResult {
  ready: boolean;
  deltaFmt: string;
  deltaColor: string;
  cashFmt: string;
  cashColor: string;
  tip: string;
}

export function computeCov(ask: string, txMedian: number): CovResult {
  const askN = parseFloat(ask) || 0;
  const ready = askN >= 100000 && txMedian > 0;
  const delta = askN - txMedian;
  const pct = txMedian ? (delta / txMedian) * 100 : 0;
  const cash = Math.max(0, delta);
  let tip = '';
  if (ready) {
    if (pct > 8) tip = 'Asking is well above what comparable flats actually sold for. Unless this unit is clearly superior (storey, view, renovation), open near the comps median (' + fmtK(txMedian) + ') and let the seller justify the gap — and budget the COV in cash if you proceed.';
    else if (pct > 2) tip = 'Asking is moderately above recent comps — normal for a well-kept unit. A fair opening offer is around ' + fmtK(txMedian) + '–' + fmtK(txMedian * 1.02) + '; keep some cash aside in case valuation lands at the comps level.';
    else if (pct >= -2) tip = "Asking is right at the recent comps level — COV risk is low. Verify the unit's storey and condition match the comps you're seeing here.";
    else tip = 'Asking is below recent comps — either a motivated seller or something to check carefully (lease, storey, condition, surroundings). Low COV risk; move quickly if it checks out.';
  }
  return {
    ready,
    deltaFmt: (delta >= 0 ? '+' : '−') + fmtK(Math.abs(delta)) + ' (' + (pct >= 0 ? '+' : '') + pct.toFixed(1) + '%)',
    deltaColor: pct > 8 ? '#B0543F' : pct > 2 ? '#B07A1F' : '#2E7D46',
    cashFmt: cash > 0 ? '~' + fmtK(cash) : 'Likely $0',
    cashColor: cash > 50000 ? '#B0543F' : cash > 0 ? '#B07A1F' : '#2E7D46',
    tip,
  };
}
