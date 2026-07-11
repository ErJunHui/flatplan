import { describe, expect, it } from 'vitest';
import { STATIONS, mrtWalkLabel, nearestMrt, townStation, trainMins } from './stations';

describe('nearestMrt', () => {
  it('finds the station at its own coordinates with a 1-min floor', () => {
    const nm = nearestMrt(1.3151, 103.7652); // Clementi MRT
    expect(nm.name).toBe('Clementi');
    expect(nm.meters).toBeCloseTo(0, 5);
    expect(nm.mins).toBe(1); // Math.max(1, …) floor
  });

  it('picks the closest of several candidates and estimates walk minutes', () => {
    // ~430 m due east of Commonwealth (1° lng ≈ 111,320 × cos(lat) m)
    const lng = 103.7982 + 430 / (111320 * Math.cos((1.3025 * Math.PI) / 180));
    const nm = nearestMrt(1.3025, lng);
    expect(nm.name).toBe('Commonwealth');
    expect(nm.meters).toBeCloseTo(430, 0);
    // 430 m × 1.3 route factor ÷ 80 m/min ≈ 6.99 → 7
    expect(nm.mins).toBe(7);
  });
});

describe('mrtWalkLabel', () => {
  it('formats the walk estimate', () => {
    const lng = 103.7982 + 430 / (111320 * Math.cos((1.3025 * Math.PI) / 180));
    expect(mrtWalkLabel(1.3025, lng)).toBe('~7 min walk → Commonwealth MRT');
  });

  it('returns "" when the nearest station is over 2 km away', () => {
    // Tuas, far west of every listed station
    expect(mrtWalkLabel(1.32, 103.63)).toBe('');
  });
});

describe('townStation', () => {
  it('maps towns to their representative station', () => {
    expect(townStation('Clementi')).toBe('Clementi');
    expect(townStation('Bukit Merah')).toBe('Redhill');
    expect(townStation('Kallang–Whampoa')).toBe('Boon Keng');
    expect(townStation('Central Area')).toBe('Chinatown');
  });

  it('falls back to Bugis for unknown towns', () => {
    expect(townStation('Atlantis')).toBe('Bugis');
  });
});

describe('trainMins', () => {
  it('is 0 for the same station or an unknown one', () => {
    expect(trainMins('Clementi', 'Clementi')).toBe(0);
    expect(trainMins('Clementi', 'Hogwarts')).toBe(0);
  });

  it('estimates Clementi → Bugis from straight-line distance', () => {
    // ~10.22 km straight line × 1.4 route factor at 32 km/h + 6 min wait
    // = 26.8 + 6 → 33
    expect(trainMins('Clementi', 'Bugis')).toBe(33);
  });

  it('is symmetric-ish for nearby stations', () => {
    expect(trainMins('Bugis', 'Novena')).toBe(trainMins('Novena', 'Bugis'));
  });
});

describe('STATIONS', () => {
  it('covers the island (ported verbatim from the prototype)', () => {
    expect(STATIONS.length).toBeGreaterThanOrEqual(100);
    for (const [, lat, lng] of STATIONS) {
      expect(lat).toBeGreaterThan(1.2);
      expect(lat).toBeLessThan(1.5);
      expect(lng).toBeGreaterThan(103.6);
      expect(lng).toBeLessThan(104.1);
    }
  });
});
