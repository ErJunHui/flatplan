import { describe, expect, it } from 'vitest';
import type { ResaleRecord } from './datagov';
import { computeTownStats, monthCutoff, recordFlatTypes } from './townStats';

const NOW = new Date('2026-07-11');

function rec(over: Partial<ResaleRecord>): ResaleRecord {
  return {
    month: '2026-05',
    town: 'CLEMENTI',
    flat_type: '4 ROOM',
    flat_model: 'New Generation',
    floor_area_sqm: '93',
    remaining_lease: '61 years 04 months',
    resale_price: '768000',
    ...over,
  };
}

describe('monthCutoff', () => {
  it('backs off whole months', () => {
    expect(monthCutoff(NOW, 6)).toBe('2026-01');
    expect(monthCutoff(NOW, 12)).toBe('2025-07');
  });
});

describe('recordFlatTypes', () => {
  it('maps flat_type directly for 4/5-room', () => {
    expect(recordFlatTypes(rec({}))).toEqual(['4']);
    expect(recordFlatTypes(rec({ flat_type: '5 ROOM' }))).toEqual(['5']);
  });

  it('splits EXECUTIVE into EA/EM by flat_model', () => {
    expect(recordFlatTypes(rec({ flat_type: 'EXECUTIVE', flat_model: 'Apartment' }))).toEqual(['EA']);
    expect(recordFlatTypes(rec({ flat_type: 'EXECUTIVE', flat_model: 'Maisonette' }))).toEqual(['EM']);
  });

  it('counts Adjoined flat rows as Jumbo too', () => {
    expect(recordFlatTypes(rec({ flat_type: 'EXECUTIVE', flat_model: 'Adjoined flat' }))).toEqual(['EA', 'J']);
    expect(recordFlatTypes(rec({ flat_type: '5 ROOM', flat_model: 'Adjoined flat' }))).toEqual(['5', 'J']);
  });

  it('ignores other flat types', () => {
    expect(recordFlatTypes(rec({ flat_type: '3 ROOM' }))).toEqual([]);
  });
});

describe('computeTownStats', () => {
  it('computes medians per town × flat type', () => {
    const stats = computeTownStats(
      [
        rec({ resale_price: '700000', floor_area_sqm: '100', remaining_lease: '60 years' }),
        rec({ resale_price: '800000', floor_area_sqm: '100', remaining_lease: '70 years' }),
        rec({ resale_price: '900000', floor_area_sqm: '100', remaining_lease: '80 years' }),
        rec({ town: 'YISHUN', resale_price: '600000' }),
      ],
      NOW,
    );
    expect(stats.CLEMENTI['4']).toEqual({ price: 800000, psm: 8000, lease: 70, n: 3 });
    expect(stats.YISHUN['4']?.n).toBe(1);
  });

  it('uses a 6-month window for 4/5-room and 12 months for thin types', () => {
    const stats = computeTownStats(
      [
        rec({ month: '2025-10' }), // 4-room, older than 6 mo → dropped
        rec({ month: '2026-03' }), // 4-room, in window
        rec({ month: '2025-10', flat_type: 'EXECUTIVE', flat_model: 'Maisonette' }), // EM, kept (12 mo)
        rec({ month: '2025-06', flat_type: 'EXECUTIVE', flat_model: 'Maisonette' }), // older than 12 mo → dropped
      ],
      NOW,
    );
    expect(stats.CLEMENTI['4']?.n).toBe(1);
    expect(stats.CLEMENTI.EM?.n).toBe(1);
    expect(stats.CLEMENTI['5']).toBeUndefined();
  });
});
