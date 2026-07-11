import { describe, expect, it } from 'vitest';
import { FT_INFO, TOWNS, rankTowns, townPricing, type Weights } from './towns';
import type { GovTownStats } from './townStats';

const W: Weights = { value: 70, mrt: 85, lease: 55, schools: 45, amenities: 55, growth: 55 };

describe('towns dataset', () => {
  it('has all 26 towns', () => {
    expect(TOWNS).toHaveLength(26);
  });

  it('every town has 4-room and 5-room medians', () => {
    for (const t of TOWNS) {
      expect(t.price4).toBeGreaterThan(0);
      expect(t.price5).toBeGreaterThan(0);
    }
  });
});

describe('rankTowns', () => {
  it('includes all towns for 4-room, none missing', () => {
    const { scored, missing } = rankTowns(W, '4');
    expect(scored).toHaveLength(26);
    expect(missing).toHaveLength(0);
  });

  it('hides towns with no stock of the selected type', () => {
    const { scored, missing } = rankTowns(W, 'J');
    // Jumbo stock exists in 7 towns only (prototype dataset)
    expect(scored.map((t) => t.name).sort()).toEqual(
      ['Ang Mo Kio', 'Bedok', 'Hougang', 'Jurong West', 'Tampines', 'Woodlands', 'Yishun'].sort(),
    );
    expect(missing).toHaveLength(26 - scored.length);
  });

  it('assigns each rank exactly once, best raw score first', () => {
    const { scored } = rankTowns(W, '5');
    const ranks = scored.map((t) => t.rank).sort((a, b) => a - b);
    expect(ranks).toEqual([...Array(scored.length).keys()]);
    const byRank = [...scored].sort((a, b) => a.rank - b.rank);
    for (let i = 1; i < byRank.length; i++) {
      expect(byRank[i - 1].raw).toBeGreaterThanOrEqual(byRank[i].raw);
    }
  });

  it('price uses the selected flat type', () => {
    const { scored } = rankTowns(W, 'EM');
    const toaPayoh = scored.find((t) => t.name === 'Toa Payoh');
    expect(toaPayoh?.price).toBe(1150000);
  });

  it('all-zero weights do not divide by zero', () => {
    const zero: Weights = { value: 0, mrt: 0, lease: 0, schools: 0, amenities: 0, growth: 0 };
    const { scored } = rankTowns(zero, '4');
    for (const t of scored) expect(t.raw).toBe(0);
  });

  it('with only price value weighted, the cheapest town ranks first', () => {
    const onlyValue: Weights = { value: 100, mrt: 0, lease: 0, schools: 0, amenities: 0, growth: 0 };
    const { scored } = rankTowns(onlyValue, '4');
    const top = scored.find((t) => t.rank === 0)!;
    const cheapest = Math.min(...scored.map((t) => t.price));
    expect(top.price).toBe(cheapest);
    expect(top.raw).toBe(1);
  });

  it('joins live stats when provided, hiding combos under 5 sales', () => {
    const stats: GovTownStats = {
      CLEMENTI: { '4': { price: 870000, psm: 9100, lease: 62, n: 40 } },
      'KALLANG/WHAMPOA': { '4': { price: 940000, psm: 10200, lease: 67, n: 25 } },
      YISHUN: { '4': { price: 630000, psm: 6400, lease: 71, n: 3 } }, // thin → hidden
    };
    const { scored, missing } = rankTowns(W, '4', stats);
    expect(scored.map((t) => t.name).sort()).toEqual(['Clementi', 'Kallang–Whampoa']);
    const clementi = scored.find((t) => t.name === 'Clementi')!;
    expect(clementi.price).toBe(870000);
    expect(clementi.psm).toBe(9100);
    expect(clementi.lease).toBe(62);
    expect(clementi.liveN).toBe(40);
    expect(missing.map((t) => t.name)).toContain('Yishun');
  });

  it('townPricing falls back to bundled numbers without stats', () => {
    const clementi = TOWNS.find((t) => t.name === 'Clementi')!;
    const p = townPricing(clementi, '4')!;
    expect(p.live).toBe(false);
    expect(p.price).toBe(850000);
    expect(p.psm).toBeCloseTo(850000 / 93, 5);
    expect(p.lease).toBe(63);
    expect(townPricing(clementi, 'J')).toBeNull(); // no jumbo stock flag
  });

  it('FT_INFO carries the typical sqm used for ~$/sqm', () => {
    expect(FT_INFO['4'].sqm).toBe(93);
    expect(FT_INFO['5'].sqm).toBe(113);
    expect(FT_INFO.EA.sqm).toBe(145);
    expect(FT_INFO.EM.sqm).toBe(147);
    expect(FT_INFO.J.sqm).toBe(160);
  });
});
