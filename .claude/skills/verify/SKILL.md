---
name: verify
description: Build/launch/drive recipe for verifying Flatplan changes in the running app
---

# Verifying Flatplan

- **Launch:** `npm run dev` in the background → http://localhost:3000 (Turbopack, ready in ~1s). Kill via the PID listening on port 3000 when done.
- **Drive:** Playwright MCP browser tools. Resize to 1280×1450 to get the full desktop layout (content max-width is 1120px); the reference crops in `screenshots/` are 909px-wide viewport shots of the prototype.
- **Ground truth:** `HDB Resale Planner.dc.html` (open with `support.js` alongside) — markup at the top, logic class at the bottom. Numbers in the UI must match `lib/finance.ts` (unit-tested, `npm test`).
- **Known-good spot checks (Tab 1, defaults):** buying power **$881k**, funding legend **Loan $595k / CPF OA $120k / Cash $80k / Grants $110,000**, BSD $21,025, repayment $2,700/mo. Income 15000 → route flips to bank, HDB card "Not eligible", grants $0. Flat type Executive Maisonette → S&CC $105 / utilities $300 / tax $21.
- **Gotchas:**
  - Playwright MCP writes screenshots/snapshots into the repo root — delete them after.
  - Font vars must stay on `<html>` (see comment in `app/layout.tsx`); if text renders in Times New Roman, that regression is back.
  - Favicon is `app/icon.svg` (accent square on page-cream, served at `/icon.svg`).
  - LightningCSS (Turbopack's CSS minifier) silently drops `translate: none !important` when `transform: none !important` sits in the same block — an @media print override of Tailwind's `-translate-x-1/2` never reaches the browser (dev AND prod). Keep print-targeted overlays translate-free (center with `inset-x-0 mx-auto`, see ShareSummary.tsx).
  - **Prod:** live at https://flatplan.vercel.app (`vercel deploy --prod --yes`, project `flatplan`, no git integration). First town-stats hit after a deploy can 502 once (cold compute); retries then cache.
  - The tab wrapper's fadeUp animation (fill `both`) leaves a `transform` on the panel, making it the containing block for `position: fixed` children. Every fixed overlay (drawer, compare bar/overlay, future dialogs) must `createPortal` to `document.body` or it pins to the panel, not the viewport (symptom: drawer scrolls with the page / clientHeight = content height).
  - First `/api/town-stats` hit recomputes (~5s, 4-way parallel pagination of data.gov.sg); after that it's cached 24h via `unstable_cache`. Bump the cache key (`town-stats-v2`) to force a recompute in dev.
