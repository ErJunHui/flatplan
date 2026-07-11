// Proxy for data.gov.sg datastore_search (HDB resale transactions), cached at
// the edge for an hour per (town, flat type, kind). Mirrors the prototype's
// two fetches: kind=recent → 100 newest full rows (drawer list + medians);
// kind=trend → 4,000 rows of analytics fields (trend / lease / storey cards).
// The Executive→EA/EM flat_model split is applied here so clients get only
// matching rows.

import { NextResponse, type NextRequest } from 'next/server';
import {
  RESALE_RESOURCE_ID,
  ftApiFilters,
  ftRowMatch,
  type ResaleRecord,
} from '@/lib/datagov';
import type { FlatType } from '@/lib/finance';

const FLAT_TYPES = ['4', '5', 'EA', 'EM', 'J'];
const ANALYTICS_FIELDS =
  'month,resale_price,flat_model,remaining_lease,storey_range,floor_area_sqm';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const town = sp.get('town') || '';
  const ft = sp.get('ft') as FlatType | null;
  const kind = sp.get('kind') === 'trend' ? 'trend' : 'recent';
  if (!town || !ft || !FLAT_TYPES.includes(ft)) {
    return NextResponse.json({ error: 'town and ft are required' }, { status: 400 });
  }

  const params = new URLSearchParams({
    resource_id: RESALE_RESOURCE_ID,
    sort: 'month desc',
    filters: JSON.stringify(ftApiFilters(ft, town)),
    limit: kind === 'trend' ? '4000' : '100',
  });
  if (kind === 'trend') params.set('fields', ANALYTICS_FIELDS);

  try {
    const res = await fetch(
      'https://data.gov.sg/api/action/datastore_search?' + params.toString(),
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) throw new Error('datastore_search ' + res.status);
    const json = await res.json();
    const records = ((json.result?.records ?? []) as ResaleRecord[]).filter((r) =>
      ftRowMatch(ft, r),
    );
    return NextResponse.json({ records });
  } catch {
    return NextResponse.json({ error: 'data.gov.sg unreachable' }, { status: 502 });
  }
}
