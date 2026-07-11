import { describe, expect, it } from 'vitest';
import type { ResaleRecord } from './datagov';
import {
  analyticsRows,
  bucketColor,
  computeCov,
  computeLeaseDecay,
  computeStoreyBars,
  computeTrend,
  drawerStats,
  salePointView,
  saleRowView,
  trendCutoff,
  vsIndicativeNote,
} from './salesAnalytics';

function rec(over: Partial<ResaleRecord>): ResaleRecord {
  return {
    month: '2026-05',
    town: 'CLEMENTI',
    flat_type: '4 ROOM',
    block: '420',
    street_name: 'CLEMENTI AVE 1',
    storey_range: '07 TO 09',
    floor_area_sqm: '93',
    flat_model: 'New Generation',
    remaining_lease: '61 years 04 months',
    resale_price: '768000',
    ...over,
  };
}

describe('drawerStats', () => {
  it('computes medians over all rows for "all"', () => {
    const rows3 = [
      rec({ floor_area_sqm: '85', resale_price: '700000' }),
      rec({ floor_area_sqm: '95', resale_price: '800000' }),
      rec({ floor_area_sqm: '105', resale_price: '900000' }),
    ];
    const s = drawerStats(rows3, 'all');
    expect(s.txMedian).toBe(800000);
    expect(s.statsCount).toBe(3);
    expect(s.txPsm).toBeCloseTo(800000 / 95, 5);
    expect(s.sizeEmpty).toBe(false);
    expect(s.countLabel).toBe('median of 3 registered sales');
  });

  it('filters by size and appends the range to the label', () => {
    const rows3 = [
      rec({ floor_area_sqm: '85', resale_price: '700000' }),
      rec({ floor_area_sqm: '95', resale_price: '800000' }),
      rec({ floor_area_sqm: '105', resale_price: '900000' }),
    ];
    const s = drawerStats(rows3, 'm');
    expect(s.fltRows).toHaveLength(2);
    expect(s.txMedian).toBe(900000); // sorted [800k, 900k] → floor(2/2)=idx 1
    expect(s.countLabel).toBe('median of 2 registered sales · 90–110');
  });

  it('falls back to all sizes when the range is empty', () => {
    const rows3 = [rec({ floor_area_sqm: '85', resale_price: '700000' })];
    const s = drawerStats(rows3, 'xl');
    expect(s.fltRows).toHaveLength(0);
    expect(s.sizeEmpty).toBe(true);
    expect(s.txMedian).toBe(700000);
    expect(s.countLabel).toBe('median of 1 registered sales');
  });
});

describe('vsIndicativeNote', () => {
  it('reports above / below / nothing', () => {
    expect(vsIndicativeNote(930000, 850000)).toBe("$80k above the app's indicative median");
    expect(vsIndicativeNote(800000, 850000)).toBe("$50k below the app's indicative median");
    expect(vsIndicativeNote(850000, 850000)).toBe('');
    expect(vsIndicativeNote(0, 850000)).toBe('');
  });
});

describe('saleRowView', () => {
  it('formats address, storey, lease and psm like the prototype', () => {
    const v = saleRowView(rec({}), '4', 800000);
    expect(v.addr).toBe('Blk 420 Clementi Ave 1');
    expect(v.storey).toBe('07–09');
    expect(v.leaseLeft).toBe('61 yrs');
    expect(v.sqm).toBe(93);
    expect(v.psmFmt).toBe('$8,258/sqm');
    expect(v.priceFmt).toBe('$768,000');
    expect(v.priceColor).toBe('#1A1D1F');
    expect(v.modelNote).toBe('');
  });

  it('flags over-budget prices and shows flat model for exec types', () => {
    const v = saleRowView(rec({ flat_model: 'Maisonette' }), 'EM', 700000);
    expect(v.priceColor).toBe('#B0543F');
    expect(v.modelNote).toBe(' · Maisonette');
  });
});

describe('computeTrend', () => {
  const cutoff = trendCutoff(new Date('2026-07-01'));

  it('cutoff is 36 months back', () => {
    expect(cutoff).toBe('2023-07');
  });

  it('needs ≥ 8 months of data', () => {
    const rows = ['2026-01', '2026-02', '2026-03'].map((m) => rec({ month: m }));
    expect(computeTrend(rows, cutoff).ready).toBe(false);
  });

  it('builds points, area and change over 8+ months', () => {
    const months = ['2025-10', '2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05'];
    const rows = months.map((m, i) => rec({ month: m, resale_price: String(700000 + i * 10000) }));
    const t = computeTrend(rows, cutoff);
    expect(t.ready).toBe(true);
    expect(t.pts.split(' ')).toHaveLength(8);
    expect(t.area.startsWith('M')).toBe(true);
    expect(t.area.endsWith('L394 114 L6 114 Z')).toBe(true);
    expect(t.fromLabel).toBe('2025-10');
    expect(t.toLabel).toBe('2026-05');
    // smoothed first = (700k+710k)/2 = 705k, last = (760k+770k)/2 = 765k → +8.5%
    expect(t.changeFmt).toBe('+8.5% over 3 yrs');
    expect(t.changeColor).toBe('#B0543F');
  });

  it('drops rows older than the cutoff', () => {
    const rows = [rec({ month: '2022-01' }), rec({ month: '2026-01' })];
    const t = computeTrend(rows, cutoff);
    expect(t.fromLabel).toBe('2026-01');
    expect(analyticsRows(rows, cutoff)).toHaveLength(1);
  });

  it('emits clean y-axis ticks and January x-ticks', () => {
    const months = ['2025-10', '2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05'];
    const rows = months.map((m, i) => rec({ month: m, resale_price: String(700000 + i * 10000) }));
    const t = computeTrend(rows, cutoff);
    // smoothed range 705k–765k → step 20k → ticks at 720/740/760k
    expect(t.yTicks.map((k) => k.label)).toEqual(['$720k', '$740k', '$760k']);
    expect(t.yTicks[0].y).toBeCloseTo(86, 1); // 110 - (15k/60k)*96
    expect(t.yTicks[2].y).toBeCloseTo(22, 1);
    // 2026-01 is index 3 of 8 → x = 6 + (3/7)*388
    expect(t.xTicks).toHaveLength(1);
    expect(t.xTicks[0].label).toBe('2026');
    expect(t.xTicks[0].x).toBeCloseTo(172.3, 1);
  });

  it('culls x-ticks near the edges where the from/to labels sit', () => {
    const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08'];
    const rows = months.map((m) => rec({ month: m }));
    const t = computeTrend(rows, cutoff);
    expect(t.xTicks).toEqual([]); // January at x=6 collides with fromLabel
  });

  it('has no ticks when not ready', () => {
    const t = computeTrend([rec({})], cutoff);
    expect(t.yTicks).toEqual([]);
    expect(t.xTicks).toEqual([]);
  });
});

describe('computeLeaseDecay', () => {
  it('regresses $/sqm on lease years across buckets', () => {
    // 20 sales at 65 yrs @ $7,000/sqm and 20 at 85 yrs @ $9,000/sqm
    const rows: ResaleRecord[] = [];
    for (let i = 0; i < 20; i++) {
      rows.push(rec({ remaining_lease: '65 years', floor_area_sqm: '100', resale_price: '700000' }));
      rows.push(rec({ remaining_lease: '85 years', floor_area_sqm: '100', resale_price: '900000' }));
    }
    const d = computeLeaseDecay(rows);
    expect(d.bars).toHaveLength(2);
    expect(d.ready).toBe(true);
    expect(d.nLabel).toBe('40 sales · 3 yrs');
    // slope = 2000/20 per year → $1,000/sqm per 10 yrs, mean psm 8000 → 12.5%
    expect(d.impact).toContain('every extra 10 years of lease adds roughly $1,000/sqm (≈12.5%)');
    expect(d.bars[1].pct).toBe(100);
    expect(d.bars[0].pct).toBe(Math.round((7000 / 9000) * 100));
  });

  it('is thin with fewer than 2 buckets of ≥5 sales', () => {
    const rows = Array.from({ length: 40 }, () => rec({ remaining_lease: '65 years' }));
    const d = computeLeaseDecay(rows);
    expect(d.bars).toHaveLength(1);
    expect(d.ready).toBe(false);
  });
});

describe('computeStoreyBars', () => {
  it('computes per-band medians and delta vs town median', () => {
    const rows: ResaleRecord[] = [];
    for (let i = 0; i < 10; i++) {
      rows.push(rec({ storey_range: '01 TO 03', floor_area_sqm: '100', resale_price: '700000' }));
      rows.push(rec({ storey_range: '10 TO 12', floor_area_sqm: '100', resale_price: '900000' }));
    }
    const s = computeStoreyBars(rows);
    expect(s.ready).toBe(true);
    expect(s.bars).toHaveLength(2);
    expect(s.bars[0].label).toBe('01–03');
    expect(s.bars[0].priceFmt).toBe('$700k');
    // town median psm = 9000 (upper median of 20) → low band = -22.2%
    expect(s.bars[0].delta).toBe('-22.2%');
    expect(s.bars[0].deltaColor).toBe('#2E7D46');
    expect(s.bars[1].delta).toBe('+0.0%');
    expect(s.bars[1].deltaColor).toBe('#8C8474');
  });

  it('is thin when bands have <5 sales', () => {
    const s = computeStoreyBars([rec({}), rec({})]);
    expect(s.ready).toBe(false);
  });
});

describe('computeCov', () => {
  it('is not ready below $100k ask or without a median', () => {
    expect(computeCov('', 800000).ready).toBe(false);
    expect(computeCov('50000', 800000).ready).toBe(false);
    expect(computeCov('800000', 0).ready).toBe(false);
  });

  it('picks the right tip band and colors', () => {
    const well = computeCov('900000', 800000); // +12.5%
    expect(well.ready).toBe(true);
    expect(well.tip).toContain('well above');
    expect(well.deltaColor).toBe('#B0543F');
    expect(well.deltaFmt).toBe('+$100k (+12.5%)');
    expect(well.cashFmt).toBe('~$100k');
    expect(well.cashColor).toBe('#B0543F');

    const mod = computeCov('830000', 800000); // +3.75%
    expect(mod.tip).toContain('moderately above');
    expect(mod.deltaColor).toBe('#B07A1F');

    const at = computeCov('805000', 800000); // +0.6%
    expect(at.tip).toContain('right at the recent comps level');
    expect(at.deltaColor).toBe('#2E7D46');

    const below = computeCov('700000', 800000); // -12.5%
    expect(below.tip).toContain('below recent comps');
    expect(below.deltaFmt).toBe('−$100k (-12.5%)');
    expect(below.cashFmt).toBe('Likely $0');
    expect(below.cashColor).toBe('#2E7D46');
  });
});

describe('bucketColor', () => {
  it('maps price buckets to pill colors (boundaries inclusive below)', () => {
    expect(bucketColor(700000)).toBe('#2E7D46'); // ≤ $700k green
    expect(bucketColor(700001)).toBe('#B07A1F'); // ≤ $850k amber
    expect(bucketColor(850000)).toBe('#B07A1F');
    expect(bucketColor(850001)).toBe('#C8402F'); // ≤ $1M red
    expect(bucketColor(1000000)).toBe('#C8402F');
    expect(bucketColor(1000001)).toBe('#1A1D1F'); // > $1M ink
  });
});

describe('salePointView', () => {
  it('builds the pill + popup view-model for a geocoded sale', () => {
    const p = salePointView(rec({}), { lat: 1.3151, lng: 103.7652 }); // at Clementi MRT
    expect(p.lat).toBe(1.3151);
    expect(p.lng).toBe(103.7652);
    expect(p.price).toBe(768000);
    expect(p.priceFmt).toBe('$768k');
    expect(p.color).toBe('#B07A1F');
    expect(p.addr).toBe('Blk 420 CLEMENTI AVE 1');
    expect(p.detail).toBe('2026-05 · storey 07 TO 09 · 93 sqm');
    expect(p.mrt).toBe('~1 min walk → Clementi MRT');
  });

  it('drops the MRT line when no station is within 2 km', () => {
    const p = salePointView(rec({}), { lat: 1.32, lng: 103.63 });
    expect(p.mrt).toBe('');
  });
});
