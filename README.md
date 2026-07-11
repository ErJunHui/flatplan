# Handoff: Flatplan — HDB Resale Planner

## Overview
Flatplan is a planning tool for first-timer couples buying an HDB resale flat in Singapore. It combines a financing calculator (grants, loan ceilings, CPF), a weighted town-ranking explorer fed by **live HDB transaction data from data.gov.sg**, a personal shortlist with scoring and a decision log, a buying-process timeline, and a plain-language summary of current government housing policies.

## About the Design Files
`HDB Resale Planner.dc.html` (open it in a browser with `support.js` alongside) is a **design reference created in HTML** — a working prototype showing the intended look, behavior, calculations and data flows. It is **not production code to copy directly**. The task is to **recreate this design in a real codebase** using the recommended stack below (or the codebase's existing patterns if one exists). The prototype's logic class is, however, an accurate reference implementation of every formula and API call — port the math faithfully.

## Fidelity
**High-fidelity.** Colors, typography, spacing, copy and interactions are final. Recreate pixel-perfectly.

---

## Recommended Tech Stack (small scale, Vercel)

The right-sized stack for a personal/low-traffic tool on Vercel:

| Layer | Recommendation | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | First-class on Vercel; route handlers give you a free API proxy layer; one repo, one deploy. |
| Styling | **Tailwind CSS v4** | The design is fully custom (no stock component look); Tailwind maps 1:1 to the inline styles in the prototype. Define the palette below as theme tokens. |
| UI components | **None / minimal shadcn/ui** | The prototype uses no component library — cards, pills, sliders and tabs are bespoke. Pull individual shadcn/ui primitives (Slider, Select, Dialog/Sheet, Tabs) only where accessibility is fiddly; restyle them to the tokens. Avoid Material/Mantine/AntD — their look will fight the design. |
| Charts | **Hand-rolled SVG (as in prototype) or Recharts** | The trend line, lease-decay bars and storey bars are simple; the prototype's SVG path code ports directly. Recharts is fine if you prefer declarative. |
| Map | **react-leaflet + Leaflet, OneMap tile server** | Same as prototype. Load with `next/dynamic` (`ssr: false`). |
| Data fetching | **SWR or TanStack Query** | Cache data.gov.sg responses per (town, flatType) key client-side; both are tiny and handle loading/error states declaratively. |
| API proxy / caching | **Next.js Route Handlers** (`/api/resale`, `/api/geocode`) | Proxy data.gov.sg and OneMap through your own routes with `revalidate: 3600` (or `unstable_cache`) — this de-flakes OneMap throttling, hides batching logic, and caches hot towns at the edge for free. No database needed. |
| Client state | **React state + one small Zustand store (with `persist`)** | Inputs/weights/shortlist/decisions persist to localStorage exactly as the prototype does. No server state, no auth, no DB. |
| Fonts | `next/font` with **Instrument Serif** + **IBM Plex Sans** | Same Google fonts as the prototype, self-hosted by next/font. |
| Testing | **Vitest** for `lib/finance.ts` | The money math (BSD bands, MSR/TDSR, EHG tiers, CPF accrued interest) is the part worth unit-testing. |
| Deploy | **Vercel Hobby** | Static pages + a couple of cached route handlers. Nothing else needed. |

**Explicitly not needed at this scale:** a database, auth, tRPC/GraphQL, Redis/KV, server components complexity (the app is one interactive client page), or a monorepo.

### Suggested structure
```
app/
  page.tsx                  // tab shell
  api/resale/route.ts       // proxy + cache: data.gov.sg datastore_search
  api/town-stats/route.ts   // Phase 4b: islandwide medians per town × flat type, ISR-cached daily
  api/geocode/route.ts      // proxy + cache: OneMap search
components/
  budget/  towns/  drawer/  shortlist/  process/  policies/  summary/
lib/
  finance.ts   // ALL money math (pure functions, unit-tested)
  towns.ts     // editorial town data (scores, notes, commute) + static median fallback; live medians come from /api/town-stats
  stations.ts  // MRT station coords + nearest/travel-time helpers
  policies.ts  // policy content (static)
store/
  usePlanner.ts // zustand: inputs, weights, shortlist, decisions, ui state
```

### Implementation plan for Claude Code (phased)
1. **Scaffold + theme** — Next.js, Tailwind tokens (palette/type below), tab shell with the 5 tabs, header, footer.
2. **Finance engine** — port `lib/finance.ts` from the prototype's logic class: `ehg()`, `bsd()`, `loanMax()`, `pmtFor()`, `maxPrice()` (iterative), CPF accrued-interest projection, cashflow model. Unit-test against the worked examples in this README.
3. **Tab 1: Budget & grants** — inputs column, grants card, buying-power card with stacked funding bar, HDB-vs-bank cards, CPF accrued interest, monthly cashflow, budget-cap toggle.
4. **Tab 2: Town explorer** — static town data, weight sliders, animated re-ranking list (FLIP or `transform` transitions), flat-type pills, compare bar + side-by-side overlay.
5. **Live data drawer** — `/api/resale` proxy; drawer with live median + $/sqm, size filter, 3-yr trend, lease decay + regression, storey breakdown, COV helper, recent-sales list.

   **4b. Dynamic town stats endpoint** — replace the hardcoded town medians with live-computed ones:
   - Add `/api/town-stats`: pull the last **6 months** of islandwide transactions from data.gov.sg (dataset is ~2k rows/month; paginate `datastore_search` with `limit=4000` + `offset` until exhausted, fields `month,town,flat_type,flat_model,resale_price,floor_area_sqm,remaining_lease`).
   - Group by **town × flat type** (apply the same Executive→EA/EM `flat_model` split and `Adjoined flat`→Jumbo mapping as the drawer) and compute: median resale price, median $/sqm, median remaining lease (years), and transaction count.
   - For thin types (EA/EM/Jumbo), widen the window to **12 months** so a handful of sales can't swing the median; still report the count.
   - Cache with ISR (`revalidate: 86400`) — the first request of the day recomputes (~2s), everyone else hits the cache. No database, no cron.
   - Restructure `lib/towns.ts` to hold **editorial fields only** (region, scores 0–10, commute mins, notes — these are judgments, not API data) and join them with `/api/town-stats` at runtime. Use the count to hide/flag town × type combos with no real stock (replaces the hand-maintained `priceEA/priceEM/priceJ` presence flags: e.g. hide below 5 sales/12mo).
   - Keep the current static numbers bundled as a **fallback** if data.gov.sg is unreachable, and surface a "live medians · last 6 months" / "indicative (offline)" label in the Town explorer so the user knows which they're seeing.
6. **Map** — react-leaflet, OneMap tiles, `/api/geocode` batch geocoding, price pills, heatmap circles, expand toggle.
7. **Tab 3: Shortlist** — quick-add paste parser, form, scoring, pass/decision log, commute matrix, persistence.
8. **Tabs 4–5 + summary** — process timeline, policies content with filter pills, share-summary dialog with print CSS + copy-as-text.
9. **Polish + deploy** — loading/error/empty states everywhere, print stylesheet, Vercel deploy.

---

## Screens / Views

Max content width 1120px, centered, 28px side padding. Page background `#F4F1EA`, base font IBM Plex Sans, ink `#1A1D1F`, body padding-bottom 80px.

**Header:** accent 12px square swatch + uppercase kicker "HDB RESALE PLANNER" (13px, 600, letter-spacing .14em, `#6B6459`); H1 "Flatplan" in Instrument Serif 44px/1.05 regular. Right side: context line (13px `#6B6459`, "First-timer couple · budget guide S$1.0M · figures indicative of mid-2026 resale market") and a dark "↗ Share summary" button (`#1A1D1F` bg, white text, 9px radius). Below: tab nav — 15px buttons, active = weight 700 + 2px accent underline, inactive `#6B6459`; 1px `#DDD6C9` rule under the row. Tabs: `1 · Budget & grants`, `2 · Town explorer`, `3 · My shortlist`, `4 · The process`, `5 · Rules & policies`. All tab panels animate in with fadeUp (.4s, translateY(10px)→0).

### Tab 1 — Budget & grants
Two-column grid `340px 1fr`, 24px gap.

**Inputs card** (standard card: `#FFFDF8` bg, 1px `#E5DECF` border, 12px radius, 22px padding): number inputs for income, debts, cash, CPF OA (13px/600 labels, inputs 15px with `#D8D0BF` border, 8px radius); selects for flat type (4-room, 5-room, Executive Apartment, Executive Maisonette, Jumbo (adjoined)) and living-near-parents (none/near/with); range sliders for tenure (10–30y) and bank rate (1.5–4.5%, step .05). Slider accent color = theme accent.

**Grants card** (dark: `#1A1D1F` bg, `#F4F1EA` text): rows for EHG / CPF Family Grant / Proximity Housing Grant with amounts, `#33362F` row dividers, total in Instrument Serif 32px accent color. Caveat line 12px `#A39C8E`.

**Buying power card:** headline number Instrument Serif 64px accent; route note; "Plan against" toggle (My buying power / Custom cap + number input); stacked funding bar 34px tall — segments Loan `#1A1D1F`, CPF `#8C8474`, Cash `#C9C0AD`, Grants accent, width transitions .6s cubic-bezier(.22,1,.36,1); legend dots 9px; stats row (BSD, ~$3,300 fees, monthly repayment).

**HDB vs bank loan cards** (2-col): the higher-ceiling card gets an accent border + floating "HIGHER CEILING" pill (top: -10px, right: 14px). Each: title 15px/700, terms line 13px `#6B6459`, max price Instrument Serif 34px, repay line, 3-item bullet list 13px `#4A463E`.

**CPF accrued interest card:** sell-after slider (1–35y), "instalments paid from CPF" checkbox, stat row (CPF+grants at purchase, instalments, accrued @2.5% in accent bold, total refund), explainer 12px.

**Monthly cashflow card:** left = line items (mortgage, S&CC, utilities, property tax, HPS+fire insurance, total); right = beige `#EFE9DC` panel with % of gross income (Instrument Serif 34px, color-coded green ≤30% / amber ≤40% / red >40%) + progress bar, then CPF-OA-coverage sentence.

**"Worth knowing" strip:** beige `#EFE9DC`, 12px radius, MSR/TDSR/COV/lease-CPF note.

### Tab 2 — Town explorer
Grid `300px 1fr`. **Left (sticky top 20px):** six weight sliders (Price value, MRT & commute, Lease runway, Primary schools, Hawkers/parks/daily life, Future growth & new lines), each label 13px/600 with live value in accent. Below a divider: "Comparing prices for" flat-type pill buttons (4-room / 5-room / Exec Apt / Maisonette / Jumbo; active = accent fill). For thin markets (EA/EM/J) an amber (`#B07A1F`) caveat paragraph appears. Footnote about the budget dot.

**Right:** animated ranked list. Each town = 86px card in a 96px slot, absolutely positioned, `transform: translateY(rank*100px)` with .55s cubic-bezier(.22,1,.36,1) — cards glide when weights change. Card row: rank (Instrument Serif 26px `#B4AC9C`) · name 16px/700 + green 8px affordability dot · region + commute · median price (red `#B0543F` if over cap) with "median {type}" + "~$X,XXX/sqm" sublines · score bar (8px, accent fill) + note · score number (Instrument Serif 28px) + "sales ›" hint · circular +/✓ compare toggle (max 4). Clicking a card opens the transactions drawer. Towns with no stock of the selected type are removed; a footnote lists them.

**Compare bar** (fixed bottom center, dark, 14px radius): chips with × remove + "Compare N →" accent button. **Compare overlay** (modal, min(1020px, 94vw)): one column per town — score, median price, vs-cap, lease, commute, MRT/schools/amenities/growth out of 10; best value per row highlighted accent/700.

### Transactions drawer (slide-over, right)
Width 460px (expands to min(1060px,96vw) when map enlarged), `#FFFDF8`, overlay `rgba(26,29,31,.35)`. Content top-to-bottom:
1. **Dark stats header:** "Live median" (Instrument Serif 34px accent) + "Median $/sqm" (34px `#F4F1EA`), side text = "median of N registered sales" + delta vs the app's indicative median.
2. **Size filter pills:** All sizes / < 90 sqm / 90–110 / 111–140 / 140+ — filters the sale list *and* recomputes the medians; beige notice if a range has no sales (stats fall back to all sizes).
3. **Price trend card:** 3-year monthly medians, 3-month smoothed; SVG line (accent, 2.5px) over soft area fill (`accent`18); % change over 3 yrs top-right (red up / green down); from/to month labels + lo–hi range.
4. **Lease decay card:** horizontal bars of median $/sqm per remaining-lease bucket (<60, 60–69, 70–79, 80–89, 90+ yrs; only buckets with ≥5 sales), accent fill scaled to max; grid `70px 1fr 110px`; below, an OLS-regression sentence: "every extra 10 years of lease adds roughly $X/sqm (≈Y%)…" with an age-vs-lease confounder caveat. Thin-data fallback text.
5. **Price by storey card:** same bar layout (fill `#8C8474`) for storey bands 01–03…16+ (≥5 sales), each showing median price + $/sqm premium/discount vs town median (red positive / green negative / grey ±1%).
6. **COV & offer helper** (beige): asking-price input → delta vs comps median (+X%, color-coded), likely COV cash, and a negotiation tip sentence that varies by delta band (>8%, 2–8%, ±2%, below).
7. **Map:** Leaflet, OneMap default tiles, maxZoom 19 / minZoom 11; each geocoded sale = a dark price pill (`.px-pill`, translate(-50%,-50%)) colored by price bucket (≤$700k green `#2E7D46`, ≤$850k amber `#B07A1F`, ≤$1M red `#C8402F`, >$1M `#1A1D1F`); popup with address/details; optional heatmap toggle draws 320m radius circles at 16% opacity; enlarge/shrink toggle; legend + geocoding progress status.
8. **Sales list:** rows with address (title-cased), month · storey · sqm · lease left (· flat model for EA/EM/Jumbo), nearest-MRT walk estimate (teal `#2E6E7D`), price (red if over budget cap) + $/sqm underneath (11px `#8C8474`).
9. Source footnote.
States: loading, fetch-error (pink `#F6E3DE` panel), no-data (beige panel; e.g. maisonettes in a town with none).

### Tab 3 — My shortlist
Grid `340px 1fr`. Left column: **"Where the listings live" dark card** — explains HDB's official Flat Portal listing marketplace has no public feed (registered sales here are the live part), with accent-button link to the HDB Flat Portal and outline links to 99.co / PropertyGuru; HFE+Singpass footnote. **Add-a-flat card** — quick-add paste box (beige) with regex parser (extracts price, lease, MRT walk minutes, town, floor, unblocked view, block label; reports what it filled), then label/town/price/lease/MRT-walk/floor fields + 3 checkboxes (school within 1km, unblocked view, near parents), accent submit.

Right: scored flat cards — score (Instrument Serif 44px, green ≥70 / amber ≥50 / red), label + town + within-budget pill, detail line, auto-remark line (PHG hint, lease <60 warning, MRT praise…), remove ×, and **"Pass ↓"** flow → inline reason input → logs to **Decision log** card ("flats we passed on", italic red reason, restore/forget). **Commute matrix** card: two station selects (A & B); each flat gets ~total minutes (walk + estimated rail + 5 min) color-coded ≤35 green / ≤50 amber / red. Empty state: dashed 2px `#D8D0BF` panel. Shortlist + decisions persist in localStorage (`flatplan.shortlist.v1`, `flatplan.decisions.v1`).

### Tab 4 — The process
Single 760px column. Vertical timeline of 7 steps (Explore & budget → HFE letter → Hunt & view → OTP → Exercise OTP → Resale application → Completion). Step 1 has a pulsing accent dot (`pulseDot` keyframes, 2s) + "YOU ARE HERE"; others 16px outlined circles connected by 2px `#D8D0BF` line. Each: title 16px/700 + small meta (durations/fees) + 14px body.

### Tab 5 — Rules & policies
900px column. Title (Instrument Serif 30px) + intro. Filter pills: All / Eligibility / Grants / Financing / Buying new (BTO) / Buying resale / After you buy. Six section cards, each: accent uppercase kicker, Instrument Serif 25px title, optional beige tag pill (e.g. "Since Oct 2024", "Up to $230k combined"); items in `205px 1fr` grid rows (name 14px/700 + optional red-tinted tag pill like "Cooling measure" / "Resale only" / "Tightened Aug 2024"; detail 13.5px/1.65 `#4A463E`); "Verify on hdb.gov.sg ↗" teal link footer. Closing beige disclaimer. Content lives in the prototype's `policiesData()` — port verbatim.

### Share summary (modal + print)
720px dialog: kicker, "Our HDB resale plan" (Instrument Serif 34px), date; 2-up stat cards (buying power dark card / planning cap beige card); grants line; priorities line; top-5 towns table; shortlisted flats (if any); disclaimer. Buttons: "Print / Save as PDF" (accent, triggers `window.print()` — print CSS shows only the dialog, full-width) and "Copy as text" (assembles a plaintext summary to clipboard, label flips to "Copied ✓" for 2s).

---

## Interactions & Behavior
- **Everything recomputes live** — sliders and inputs update grants, ceilings, bars, ranks, affordability dots in the same frame. Bars/positions use `transition` (.5–.6s cubic-bezier(.22,1,.36,1)); the rank list animates via transform, never remounts.
- Budget cap toggle drives *all* affordability coloring app-wide (town dots, prices, sale rows, shortlist pills, compare overlay).
- Drawer data is cached per `(town, flatType)` key for the session; trend/analytics fetch (4000 rows) runs in parallel with the 25-row recent list.
- Geocoding runs in batches of 4 with 150ms gaps and one retry (450ms) per address; results stream onto the map incrementally with a "Locating blocks… / N of M sales mapped" status.
- Buttons/hover: cards lift with border `#B4AC9C` + soft shadow; accent buttons brighten on hover. Focus rings: 2px `accent`33.
- Loading / error / empty states exist for every remote panel (listed per-panel above).

## State Management
Client-only. One store: `inp` (income, debts, cash, cpf, flatType, parents, tenure, bankRate), `w` (6 weights 0–100), `budgetMode`/`customBudget`, `cpfYears`/`cpfPay`, `compare[]` (≤4), `tab`, drawer state (`town`, `flatType`, `rows`, `points`, size filter, map big/heat), trend cache, shortlist form `f`, `shortlist[]`, `decisions[]`, `passingIdx`/`passReason`, `workA`/`workB`, summary open/copied, `polFilter`. Persist only `shortlist` and `decisions` to localStorage.

## Data & Formulas (port exactly from the prototype's logic class)
**Live data:** data.gov.sg datastore_search, resource `d_8b84c4ee58e3cfc0ece0d773c8ca6abc` (HDB resale transactions). Filters: `town` (UPPERCASE; `Kallang–Whampoa` → `KALLANG/WHAMPOA`), flat type `4 ROOM` / `5 ROOM` / `EXECUTIVE`; Executive rows split client-side by `flat_model` containing "maisonette" (EM) or not (EA); Jumbo = filter `flat_model: "Adjoined flat"`. Recent list: limit 100, sort `month desc`, filtered → first 25. Analytics: limit 4000 with fields `month,resale_price,flat_model,remaining_lease,storey_range,floor_area_sqm`, cut to last 36 months. **Geocoding:** OneMap `/api/common/elastic/search`. **Tiles:** `https://www.onemap.gov.sg/maps/tiles/Default/{z}/{x}/{y}.png` (attribute SLA).

**Money math:** EHG income tiers ($120k at ≤$1.5k → $0 above $9k, step $5k per $500 band); Family Grant $80k (4-room or smaller) / $50k (bigger), income ≤$14k; PHG $30k with / $20k near. MSR = 30% gross, TDSR = 55% − debts; payment cap = min. HDB loan: 2.6%, ≤25y, income ≤$14k; bank: stress rate max(input, 4.0%), ≤30y. LTV 75% both. Max price solved iteratively (4 rounds): `equity = funds − BSD(p) − 3300; p = min(equity/0.25, loanCeil + equity)`. BSD bands: 1% first $180k, 2% next $180k, 3% next $640k, 4% next $500k, 5% next $1.5M, 6% above. CPF accrued interest: 2.5% compounded on lump (CPF+grants) + future value of CPF-paid instalments. Cashflow: S&CC $78/$93/$105, utilities $220/$250/$300, property tax $8/$13/$21 per month (4R / 5R / exec+jumbo), HPS+fire $45; OA inflow = 2 × min(income/2, $8k) × 23.06%. Typical sqm for the ~$/sqm approximation: 93 / 113 / 145 / 147 / 160 (4R/5R/EA/EM/J). Commute estimate: walk + straight-line-km × 1.4 route factor at 32 km/h + 6 min wait + 5 min far end. Static town dataset (26 towns × prices per flat type, lease, scores 0–10, notes) and the MRT station coordinate list are in the prototype — copy into `lib/towns.ts` / `lib/stations.ts`.

## Design Tokens
- **Colors:** page `#F4F1EA`; card `#FFFDF8`; card border `#E5DECF`; hairline `#EEE8DA`; rule `#DDD6C9`; input border `#D8D0BF`; beige panel `#EFE9DC`; ink `#1A1D1F`; body `#4A463E`; muted `#6B6459`; faint `#8C8474`; sand `#B4AC9C`; dark-card text `#F4F1EA` / muted `#A39C8E` / divider `#33362F` / outline `#4A4E45`; **accent `#C8402F`** (user-tweakable; alternates `#1F6E63`, `#2A5FDB`); green `#2E7D46` (+bg `#E3EFE6`); amber `#B07A1F`; red `#B0543F` (+bg `#F6E3DE`); teal link `#2E6E7D`; cash bar `#C9C0AD`.
- **Type:** Instrument Serif (regular, display: 64/44/34/32/30/28/26/25px) + IBM Plex Sans 400–700 (UI: 15 nav, 14 body, 13 labels, 12 meta, 11 fine, 10–11 uppercase kickers with .1–.14em tracking).
- **Radii:** cards/drawer panels 12px, dialogs 16px, inputs/buttons 8–9px, pills 20px, bars 4px. **Shadows:** overlay `0 24px 70px rgba(0,0,0,.3)`; drawer `-12px 0 40px rgba(0,0,0,.18)`; hover `0 2px 10px rgba(26,29,31,.06)`. **Motion:** cubic-bezier(.22,1,.36,1) for movement; fadeUp .4s for panels.

## Assets
No image assets. Fonts from Google Fonts (Instrument Serif, IBM Plex Sans); Leaflet CSS/JS; OneMap tiles + geocoder and data.gov.sg API (both free; attribute OneMap/SLA and cite data.gov.sg as source).

## Screenshots
Reference captures in `screenshots/` (viewport crops — open the prototype for full pages and live behavior):
- `01-budget.png` — Tab 1, Budget & grants
- `02-towns.png` — Tab 2, Town explorer
- `03-shortlist.png` — Tab 3, My shortlist (empty state)
- `04-process.png` — Tab 4, The process
- `05-policies.png` — Tab 5, Rules & policies
- `06-sales-drawer.png` — Transactions drawer with live data.gov.sg medians and trend

## Files
- `HDB Resale Planner.dc.html` — the full prototype: template (markup + inline styles) and logic class (all formulas, data, API calls, policy content).
- `support.js` — prototype runtime only; ignore for implementation.
- `screenshots/` — reference captures listed above.
