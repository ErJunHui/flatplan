import { describe, expect, it } from 'vitest';
import { flatRemarks, parseListing, scoreFlat, type Flat } from './shortlist';
import type { Weights } from './towns';

// The app's default slider weights (store defaults), wSum = 365.
const W: Weights = { value: 70, mrt: 85, lease: 55, schools: 45, amenities: 55, growth: 55 };

const base: Flat = {
  label: 'Blk 420 Clementi Ave 1',
  town: 'Clementi',
  price: 750000,
  lease: 70,
  mrtWalk: 8,
  floor: 'mid',
  school1km: false,
  unblocked: false,
  nearParents: false,
};

describe('scoreFlat', () => {
  it('matches the worked example (Clementi form defaults)', () => {
    // nPrice = 1 − 250k/700k = 0.642857…, nMrt = 1 − 6/16 = 0.625,
    // nLease = 25/50 = 0.5, school 0, amen = (8/10)/1.25 = 0.64, growth 0.7
    // raw = (70·0.642857 + 85·0.625 + 55·0.5 + 45·0 + 55·0.64 + 55·0.7) / 365
    //     = 199.325 / 365 = 0.54609… → 55
    expect(scoreFlat(base, W)).toBe(55);
  });

  it('matches the worked example for a strong flat (Ang Mo Kio)', () => {
    const fl: Flat = {
      ...base,
      town: 'Ang Mo Kio',
      price: 550000,
      lease: 92,
      mrtWalk: 2,
      floor: 'high',
      school1km: true,
      unblocked: true,
    };
    // nPrice = 1 − 50k/700k = 0.928571…, nMrt = 1, nLease = 0.94, school 1,
    // amen = (0.8 + 0.25)/1.25 = 0.84, growth 0.7
    // raw = (65 + 85 + 51.7 + 45 + 46.2 + 38.5) / 365 = 0.90795… → 91
    expect(scoreFlat(fl, W)).toBe(91);
  });

  it('clamps the price / lease / MRT normalisations to 0…1', () => {
    // Cheap + long lease + at-the-door MRT can't exceed each factor's cap…
    const dream: Flat = { ...base, price: 100000, lease: 99, mrtWalk: 0 };
    // nPrice = nLease = nMrt = 1 →
    // raw = (70 + 85 + 55 + 0 + 55·0.64 + 55·0.7) / 365 = 283.7/365 → 78
    expect(scoreFlat(dream, W)).toBe(78);
    // …and an awful flat bottoms out at 0 for those factors.
    const dud: Flat = { ...base, price: 2000000, lease: 40, mrtWalk: 30 };
    // raw = (0 + 0 + 0 + 0 + 35.2 + 38.5) / 365 = 0.2019… → 20
    expect(scoreFlat(dud, W)).toBe(20);
  });

  it('falls back to Clementi town scores for an unknown town', () => {
    expect(scoreFlat({ ...base, town: 'Atlantis' }, W)).toBe(scoreFlat(base, W));
  });

  it('survives all-zero weights (wSum || 1 guard)', () => {
    const zero: Weights = { value: 0, mrt: 0, lease: 0, schools: 0, amenities: 0, growth: 0 };
    expect(scoreFlat(base, zero)).toBe(0);
  });
});

describe('flatRemarks', () => {
  it('suggests PHG only when near parents and no PHG is set in the budget', () => {
    const fl = { ...base, nearParents: true };
    expect(flatRemarks(fl, 0)).toContain('could unlock $20k PHG');
    expect(flatRemarks(fl, 20000)).not.toContain('PHG');
  });

  it('flags short leases and praises close MRT', () => {
    const r = flatRemarks({ ...base, lease: 59, mrtWalk: 5 }, 0);
    expect(r).toContain('Lease under 60 yrs — check CPF usage limits for your ages');
    expect(r).toContain('Excellent MRT access');
    expect(r).toContain(' · '); // joined with middots
  });

  it('calls out high floor + unblocked as a resale story', () => {
    const r = flatRemarks({ ...base, floor: 'high', unblocked: true }, 0);
    expect(r).toBe('High floor + unblocked — strong resale story');
  });

  it('falls back to the no-flags line', () => {
    expect(flatRemarks(base, 0)).toBe('No flags — compare against your other contenders');
  });
});

describe('parseListing', () => {
  it('parses the placeholder example end to end', () => {
    const { upd, found } = parseListing(
      "Blk 420 Clementi Ave 1 · 4-room · $768,000 · 68 years lease · 6 min walk to Clementi MRT · high floor",
    );
    expect(upd).toMatchObject({
      price: 768000,
      lease: 68,
      mrtWalk: 6,
      town: 'Clementi',
      floor: 'high',
      label: 'Blk 420 Clementi Ave 1',
    });
    expect(found).toEqual([
      'price $768,000',
      'lease 68 yrs',
      '6 min to MRT',
      'Clementi',
      'high floor',
    ]);
  });

  it('reads a bare ddd,ddd price and enforces the $100k floor', () => {
    expect(parseListing('asking 768,000 firm').upd.price).toBe(768000);
    expect(parseListing('$50,000 COV').upd.price).toBeUndefined();
  });

  it('accepts leases only in the 40–99 yr band', () => {
    expect(parseListing('68 yrs lease').upd.lease).toBe(68);
    expect(parseListing('35 years lease').upd.lease).toBeUndefined();
  });

  it('matches hyphenated walk times and low/ground floors', () => {
    const { upd } = parseListing('8-min walk, ground floor unit');
    expect(upd.mrtWalk).toBe(8);
    expect(upd.floor).toBe('low');
  });

  it('recognises split town names and view keywords', () => {
    const { upd } = parseListing('Rare whampoa unit with panoramic views');
    expect(upd.town).toBe('Kallang–Whampoa');
    expect(upd.unblocked).toBe(true);
  });

  it('falls back to the first line (48 chars) when no block label is found', () => {
    const long = 'x'.repeat(60) + '\nsecond line';
    expect(parseListing(long).upd.label).toBe('x'.repeat(48));
  });

  it('reports nothing found for unrecognisable text', () => {
    expect(parseListing('hello world').found).toEqual([]);
  });
});
