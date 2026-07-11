# Flatplan — HDB Resale Planner

A planning tool for first-timer couples buying an HDB resale flat in Singapore.
See `README.md` for the full handoff (architecture, phased plan, formulas). This
file records the **design tokens** — the single source of truth for palette,
type, radii, shadows, and motion. Match the prototype (`HDB Resale Planner.dc.html`)
pixel-perfectly; check tabs against `screenshots/`.

## Tech stack
Next.js 15 (App Router) + TypeScript · Tailwind CSS v4 · next/font · Vitest for
`lib/finance.ts`. Client-only app, one interactive page. No DB/auth. Deploy: Vercel.

## Design tokens

Tokens are defined once in `app/globals.css` under `@theme` (Tailwind v4). Use the
Tailwind utility (e.g. `bg-card`, `text-muted`, `text-accent`) rather than raw hex.

### Colors
| Token | Hex | Use |
|---|---|---|
| page | `#F4F1EA` | page background |
| card | `#FFFDF8` | standard card bg |
| card-border | `#E5DECF` | card border |
| hairline | `#EEE8DA` | faint divider |
| rule | `#DDD6C9` | nav rule / footer top border |
| input-border | `#D8D0BF` | input/select borders |
| beige | `#EFE9DC` | beige info panels |
| ink | `#1A1D1F` | primary ink / dark cards |
| body | `#4A463E` | body text |
| muted | `#6B6459` | muted labels, kickers |
| faint | `#8C8474` | faint meta / CPF bar |
| sand | `#B4AC9C` | rank numerals, hover border, outline button border |
| **accent** | **`#C8402F`** | primary accent (user-tweakable) |
| accent-alt-1 | `#1F6E63` | accent alternate |
| accent-alt-2 | `#2A5FDB` | accent alternate |
| green | `#2E7D46` | good / affordable |
| green-bg | `#E3EFE6` | green tint bg |
| amber | `#B07A1F` | caution |
| red | `#B0543F` | over-budget / warning |
| red-bg | `#F6E3DE` | red/error tint bg |
| teal | `#2E6E7D` | teal links, MRT walk |
| cash-bar | `#C9C0AD` | funding bar "cash" segment |

Dark-card palette: text `#F4F1EA` · muted `#A39C8E` · divider `#33362F` · outline `#4A4E45`.

Price-pill buckets (map): ≤$700k green `#2E7D46` · ≤$850k amber `#B07A1F` · ≤$1M red `#C8402F` · >$1M ink `#1A1D1F`.

### Type
- **Instrument Serif** (regular, and italic available) — display numerals & headings.
  Sizes seen: 64 / 44 / 34 / 32 / 30 / 28 / 26 / 25 px.
- **IBM Plex Sans** 400–700 — UI. 15 nav · 14 body · 13 labels · 12 meta ·
  11 fine · 10–11 uppercase kickers with `.1`–`.14em` letter-spacing.

### Radii
cards / drawer panels `12px` · dialogs `16px` · inputs / buttons `8–9px` ·
pills `20px` · bars `4px` · header accent swatch `2px`.

### Shadows
- overlay: `0 24px 70px rgba(0,0,0,.3)`
- drawer: `-12px 0 40px rgba(0,0,0,.18)`
- hover (card lift): `0 2px 10px rgba(26,29,31,.06)` with border → `#B4AC9C`
- price pill: `0 1px 4px rgba(0,0,0,.35)`

### Motion
- Movement (bars, rank list, funding segments): `cubic-bezier(.22,1,.36,1)`,
  durations `.5–.6s`.
- Panel entrance: `fadeUp .4s` (opacity 0→1, translateY(10px)→0).
- `pulseDot` 2s on the "YOU ARE HERE" timeline dot.
- Focus ring: `2px solid` accent at 20% (`#C8402F33`), offset 1px.

### Layout
Max content width **1120px**, centered, **28px** side padding. Header padding
`36px 28px 0`. Body `padding-bottom: 80px`. Base font IBM Plex Sans, ink `#1A1D1F`,
page bg `#F4F1EA`.

## Conventions
- `lib/finance.ts` = **pure functions**, unit-tested (Vitest) against the worked
  examples before any UI consumes them. Port math exactly from the prototype's
  logic class (bottom of the `.dc.html`).
- Port static data verbatim: `lib/towns.ts` (26 towns), `lib/stations.ts` (MRT
  coords), `lib/policies.ts` (policy content).
- `support.js` is prototype runtime only — **ignore**.
- data.gov.sg resale resource: `d_8b84c4ee58e3cfc0ece0d773c8ca6abc`. OneMap for
  geocoding + tiles. Cite data.gov.sg; attribute OneMap/SLA.

## Phased plan (stop for review after each — see README §Implementation plan)
1. Scaffold + theme (tab shell, header, footer) ✓
2. Finance engine `lib/finance.ts` + Vitest ✓
3. Tab 1 Budget & grants ✓
4. Tab 2 Town explorer ✓
5. Live data drawer (+ 4b dynamic town stats endpoint) ✓
6. Map ✓ · 7. Tab 3 Shortlist ✓ · 8. Tabs 4–5 + share summary ✓ · 9. Polish + deploy ✓
   (live at https://flatplan.vercel.app — Vercel project `flatplan`, CLI deploy, no git integration)
