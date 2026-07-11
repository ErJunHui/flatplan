// Phase 4b: live islandwide town × flat-type medians. Pulls the last 12
// months of transactions (~2k rows/month) by paginating datastore_search,
// then groups/medians via lib/townStats. The whole computation is cached for
// a day (ISR-style via unstable_cache) — the first request of the day
// recomputes, everyone else hits the cache. No database, no cron.

import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import { RESALE_RESOURCE_ID, type ResaleRecord } from '@/lib/datagov';
import { computeTownStats, monthCutoff } from '@/lib/townStats';

const FIELDS = 'month,town,flat_type,flat_model,resale_price,floor_area_sqm,remaining_lease';
const PAGE = 4000;
const MAX_ROWS = 60000; // safety cap ≈ 2.5× the expected 12-month volume

async function fetchPage(offset: number): Promise<ResaleRecord[]> {
  const params = new URLSearchParams({
    resource_id: RESALE_RESOURCE_ID,
    sort: 'month desc',
    fields: FIELDS,
    limit: String(PAGE),
    offset: String(offset),
  });
  const res = await fetch(
    'https://data.gov.sg/api/action/datastore_search?' + params.toString(),
    { cache: 'no-store' },
  );
  if (!res.ok) throw new Error('datastore_search ' + res.status);
  const json = await res.json();
  return (json.result?.records ?? []) as ResaleRecord[];
}

async function fetchLast12Months(cutoff12: string): Promise<ResaleRecord[]> {
  // Newest-first pages, 4 fetched concurrently per round; stop once a page
  // comes back short (dataset exhausted) or reaches months older than the
  // window. A round may overshoot by a few pages — computeTownStats drops
  // out-of-window rows anyway.
  const CONCURRENCY = 4;
  const all: ResaleRecord[] = [];
  for (let offset = 0; offset < MAX_ROWS; offset += PAGE * CONCURRENCY) {
    const offsets = Array.from({ length: CONCURRENCY }, (_, i) => offset + i * PAGE);
    const pages = await Promise.all(offsets.map(fetchPage));
    let done = false;
    for (const records of pages) {
      all.push(...records);
      const oldest = String(records[records.length - 1]?.month ?? '');
      if (records.length < PAGE || (oldest && oldest < cutoff12)) {
        done = true;
        break;
      }
    }
    if (done) break;
  }
  return all;
}

const getTownStats = unstable_cache(
  async () => {
    const now = new Date();
    const records = await fetchLast12Months(monthCutoff(now, 12));
    return { asOf: now.toISOString(), stats: computeTownStats(records, now) };
  },
  ['town-stats-v2'],
  { revalidate: 86400 },
);

export async function GET() {
  try {
    const data = await getTownStats();
    return NextResponse.json({ live: true, ...data });
  } catch {
    return NextResponse.json(
      { live: false, error: 'data.gov.sg unreachable' },
      { status: 502 },
    );
  }
}
