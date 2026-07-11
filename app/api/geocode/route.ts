// Proxy for OneMap's elastic search geocoder, cached at the edge per address
// (block coordinates never move, so an hour is conservative). First hit wins;
// a missing `results` field or repeated 429s mean OneMap throttled us —
// surfaced as 502 so the client retries once. Unlike the prototype (which
// geocoded from each visitor's browser IP), every request here shares the
// server's IP, so OneMap's burst limit trips easily — 429s are retried with a
// short backoff before giving up.

import { NextResponse, type NextRequest } from 'next/server';

interface OneMapHit {
  LATITUDE?: string;
  LONGITUDE?: string;
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || '';
  if (!q.trim()) {
    return NextResponse.json({ error: 'q is required' }, { status: 400 });
  }

  const params = new URLSearchParams({
    searchVal: q,
    returnGeom: 'Y',
    getAddrDetails: 'N',
    pageNum: '1',
  });

  try {
    let res: Response;
    for (let attempt = 0; ; attempt++) {
      res = await fetch(
        'https://www.onemap.gov.sg/api/common/elastic/search?' + params.toString(),
        { next: { revalidate: 3600 } },
      );
      if (res.status !== 429 || attempt >= 2) break;
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
    }
    if (!res.ok) throw new Error('onemap ' + res.status);
    const json = await res.json();
    if (!json.results) throw new Error('throttled');
    const hit = (json.results as OneMapHit[])[0];
    if (hit?.LATITUDE) {
      return NextResponse.json({
        lat: parseFloat(hit.LATITUDE),
        lng: parseFloat(hit.LONGITUDE || ''),
      });
    }
    return NextResponse.json({ found: false }); // genuine no-match
  } catch {
    return NextResponse.json({ error: 'OneMap unreachable' }, { status: 502 });
  }
}
