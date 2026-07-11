// Shortlist scoring, auto-remarks and the quick-add paste parser, ported
// verbatim from the prototype's `scoredFlats` block and `parsePasteText()`.
// Pure functions — the store owns persistence, components own presentation.

import { fmt } from './finance';
import { TOWNS, type Weights } from './towns';

export type Floor = 'low' | 'mid' | 'high';

export interface Flat {
  label: string;
  town: string;
  price: number;
  lease: number; // years left
  mrtWalk: number; // minutes
  floor: Floor;
  school1km: boolean;
  unblocked: boolean;
  nearParents: boolean;
}

export interface Decision {
  flat: Flat;
  reason: string;
  date: string; // pre-formatted en-SG date, e.g. "11 Jul 2026"
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/**
 * 0–100 score against the Town explorer slider weights. Price, lease and MRT
 * walk are normalised on fixed bands ($500k–$1.2M, 45–95 yrs, 2–18 min);
 * schools is the 1 km checkbox; amenities blends the town score with the
 * unblocked-view bonus; growth is the town score. Floor level affects the
 * remarks only, not the score (as in the prototype). Unknown towns fall back
 * to Clementi's editorial scores.
 */
export function scoreFlat(fl: Flat, w: Weights): number {
  const t = TOWNS.find((x) => x.name === fl.town) || TOWNS[5];
  const nPrice = clamp01(1 - (fl.price - 500000) / 700000);
  const nLease = clamp01((fl.lease - 45) / 50);
  const nMrt = clamp01(1 - (fl.mrtWalk - 2) / 16);
  const nSchool = fl.school1km ? 1 : 0;
  const amen = (t.amenities / 10 + (fl.unblocked ? 0.25 : 0)) / 1.25;
  const wSum = w.value + w.mrt + w.lease + w.schools + w.amenities + w.growth || 1;
  const raw =
    (w.value * nPrice +
      w.mrt * nMrt +
      w.lease * nLease +
      w.schools * nSchool +
      w.amenities * Math.min(1, amen) +
      w.growth * (t.growth / 10)) /
    wSum;
  return Math.round(raw * 100);
}

/** Auto-remark line; `phgNow` is the PHG amount currently set in the budget. */
export function flatRemarks(fl: Flat, phgNow: number): string {
  const remarks: string[] = [];
  if (fl.nearParents && phgNow === 0)
    remarks.push('Near parents — could unlock $20k PHG (set it in Budget tab)');
  if (fl.lease < 60) remarks.push('Lease under 60 yrs — check CPF usage limits for your ages');
  if (fl.mrtWalk <= 5) remarks.push('Excellent MRT access');
  if (fl.floor === 'high' && fl.unblocked) remarks.push('High floor + unblocked — strong resale story');
  return remarks.join(' · ') || 'No flags — compare against your other contenders';
}

export interface ParseResult {
  upd: Partial<Flat>;
  found: string[]; // human-readable list of what was recognised
}

/**
 * Best-effort extraction of price / lease / MRT walk / town / floor / view /
 * label from a pasted listing summary. `found` is empty when nothing useful
 * was recognised (the caller should then leave the form untouched).
 */
export function parseListing(txt: string): ParseResult {
  const found: string[] = [];
  const upd: Partial<Flat> = {};
  const low = txt.toLowerCase();

  const priceM = txt.match(/\$\s*([\d][\d,]{5,})/) || txt.match(/([\d]{3},[\d]{3})/);
  if (priceM) {
    const p = parseInt(priceM[1].replace(/,/g, ''));
    if (p >= 100000) {
      upd.price = p;
      found.push('price ' + fmt(p));
    }
  }

  const leaseM = low.match(/(\d{2,3})\s*(?:years?|yrs?)/);
  if (leaseM) {
    const l = parseInt(leaseM[1]);
    if (l >= 40 && l <= 99) {
      upd.lease = l;
      found.push('lease ' + l + ' yrs');
    }
  }

  const mrtM = low.match(/(\d{1,2})\s*[-\s]*min/);
  if (mrtM) {
    upd.mrtWalk = parseInt(mrtM[1]);
    found.push(mrtM[1] + ' min to MRT');
  }

  const town = TOWNS.find((t) =>
    t.name.toLowerCase().split(/[–\/]/).some((part) => part && low.includes(part.trim())),
  );
  if (town) {
    upd.town = town.name;
    found.push(town.name);
  }

  if (/high\s*floor|penthouse|top\s*floor/.test(low)) {
    upd.floor = 'high';
    found.push('high floor');
  } else if (/low\s*floor|ground/.test(low)) {
    upd.floor = 'low';
    found.push('low floor');
  }
  if (/unblocked|panoramic/.test(low)) {
    upd.unblocked = true;
    found.push('unblocked view');
  }

  const blkM = txt.match(/bl(?:oc)?k\.?\s*\d+\w?[^,\n·|]{0,30}/i);
  if (blkM) upd.label = blkM[0].trim();
  else upd.label = txt.split('\n')[0].trim().slice(0, 48);

  return { upd, found };
}
