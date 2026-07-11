import { create } from "zustand";
import type { FlatType, PlannerInputs } from "@/lib/finance";
import { addrKey, type ResaleRecord } from "@/lib/datagov";
import { salePointView, type GeoPoint, type SalePoint, type SizeKey } from "@/lib/salesAnalytics";
import type { Weights } from "@/lib/towns";
import { parseListing, type Decision, type Flat } from "@/lib/shortlist";
import type { PolFilter } from "@/lib/policies";

export type BudgetMode = "auto" | "custom";

export interface TxState {
  open: boolean;
  town: string;
  flatType: FlatType;
  rows: ResaleRecord[]; // 25 newest matching sales
  loading: boolean;
  error: boolean;
  points: SalePoint[]; // geocoded sales, streamed onto the map
  geo: Record<string, GeoPoint | null>; // address key → coords (null = no match yet/ever)
  geoLoading: boolean;
}

export interface TrendState {
  key: string; // `${town}|${flatType}`
  loading: boolean;
  rows: ResaleRecord[]; // up to 4,000 analytics rows
}

interface PlannerState {
  inp: PlannerInputs;
  budgetMode: BudgetMode;
  customBudget: number;
  cpfYears: number;
  cpfPay: boolean;
  w: Weights;
  compare: string[]; // town names, max 4
  cmpOpen: boolean;
  tx: TxState;
  trend: TrendState;
  txSizeFilter: SizeKey;
  covAsk: string;
  mapBig: boolean;
  heatOn: boolean;
  // Tab 3 — shortlist
  f: Flat; // add-a-flat form
  paste: string;
  parseMsg: string;
  shortlist: Flat[];
  decisions: Decision[];
  passingIdx: number; // shortlist index with the pass-reason input open, -1 = none
  passReason: string;
  workA: string;
  workB: string;
  // Tab 5 + share summary
  polFilter: PolFilter;
  sumOpen: boolean;
  copied: boolean;
  setInp: (patch: Partial<PlannerInputs>) => void;
  setBudgetMode: (mode: BudgetMode) => void;
  setCustomBudget: (value: number) => void;
  setCpfYears: (years: number) => void;
  setCpfPay: (on: boolean) => void;
  setW: (patch: Partial<Weights>) => void;
  toggleCompare: (name: string) => void;
  removeCompare: (name: string) => void;
  setCmpOpen: (open: boolean) => void;
  openTx: (town: string) => void;
  closeTx: () => void;
  setTxSizeFilter: (key: SizeKey) => void;
  setCovAsk: (value: string) => void;
  toggleMapBig: () => void;
  toggleHeat: () => void;
  // Tab 3 — shortlist
  hydrateShortlist: () => void;
  setF: (patch: Partial<Flat>) => void;
  setPaste: (value: string) => void;
  parsePaste: () => void;
  addFlat: () => void;
  removeFlat: (idx: number) => void;
  startPass: (idx: number) => void;
  setPassReason: (value: string) => void;
  cancelPass: () => void;
  confirmPass: (idx: number) => void;
  restoreDecision: (idx: number) => void;
  forgetDecision: (idx: number) => void;
  setWorkA: (name: string) => void;
  setWorkB: (name: string) => void;
  setPolFilter: (filter: PolFilter) => void;
  setSumOpen: (open: boolean) => void;
  setCopied: (copied: boolean) => void;
}

// Only the shortlist and decision log persist (README §State Management).
const LS_SHORTLIST = "flatplan.shortlist.v1";
const LS_DECISIONS = "flatplan.decisions.v1";

function persist(key: string, list: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {}
}

function readList<T>(key: string): T[] | null {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    return Array.isArray(saved) ? saved : null;
  } catch {
    return null;
  }
}

// Session caches per (town, flatType), like the prototype's _txCache /
// _trendCache2 — module-level so they survive drawer close/reopen. geoCache
// keys are addresses; a cached null is a genuine no-match (never re-fetched).
const txCache = new Map<string, ResaleRecord[]>();
const trendCache = new Map<string, ResaleRecord[]>();
const geoCache = new Map<string, GeoPoint | null>();

// One address via /api/geocode, with one retry on failure/throttle. Returns
// null for a genuine no-match (cacheable) and undefined when the geocoder was
// unreachable — those stay uncached so a later drawer open retries them.
async function geocodeOne(q: string): Promise<GeoPoint | null | undefined> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch("/api/geocode?q=" + encodeURIComponent(q));
      if (!res.ok) throw new Error(String(res.status));
      const json = await res.json();
      if (typeof json.lat === "number") return { lat: json.lat, lng: json.lng };
      return null; // genuine no-match
    } catch {
      if (attempt === 0) await new Promise((r) => setTimeout(r, 450));
    }
  }
  return undefined;
}

// Defaults match the prototype's initial state.
export const usePlanner = create<PlannerState>((set, get) => {
  // Push whatever is geocoded so far into tx (points stream onto the map
  // incrementally); no-op if the drawer has moved on to another key.
  const publishPoints = (rows: ResaleRecord[], key: string, stillLoading: boolean) => {
    const cur = get().tx;
    if (cur.town + "|" + cur.flatType !== key) return;
    const geo: Record<string, GeoPoint | null> = {};
    const points: SalePoint[] = [];
    for (const r of rows) {
      const k = addrKey(r);
      const g = geoCache.get(k) ?? null;
      geo[k] = g;
      if (g) points.push(salePointView(r, g));
    }
    set({ tx: { ...cur, points, geo, geoLoading: stillLoading } });
  };

  // Dedupe addresses, then fetch in small batches to avoid OneMap throttling.
  const geocodeRows = async (rows: ResaleRecord[], key: string) => {
    const queries = [...new Set(rows.map(addrKey))].filter((q) => !geoCache.has(q));
    const BATCH = 4;
    for (let i = 0; i < queries.length; i += BATCH) {
      const batch = queries.slice(i, i + BATCH);
      const results = await Promise.all(batch.map(geocodeOne));
      batch.forEach((q, j) => {
        if (results[j] !== undefined) geoCache.set(q, results[j]);
      });
      publishPoints(rows, key, i + BATCH < queries.length);
      if (i + BATCH < queries.length) await new Promise((r) => setTimeout(r, 150));
    }
    publishPoints(rows, key, false);
  };

  // Analytics fetch (4,000 rows) runs in parallel with the 25-row recent list.
  const fetchTrend = (town: string, ft: FlatType) => {
    const key = town + "|" + ft;
    const cached = trendCache.get(key);
    if (cached) {
      set({ trend: { key, loading: false, rows: cached } });
      return;
    }
    set({ trend: { key, loading: true, rows: [] } });
    fetch(`/api/resale?town=${encodeURIComponent(town)}&ft=${ft}&kind=trend`)
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const json = await res.json();
        const rows: ResaleRecord[] = json.records || [];
        trendCache.set(key, rows);
        if (get().trend.key !== key) return; // drawer moved on
        set({ trend: { key, loading: false, rows } });
      })
      .catch(() => {
        if (get().trend.key === key) set({ trend: { key, loading: false, rows: [] } });
      });
  };

  return {
    inp: {
      income: 9000,
      debts: 0,
      cash: 80000,
      cpf: 120000,
      flatType: "4",
      parents: "none",
      tenure: 25,
      bankRate: 2.7,
    },
    budgetMode: "auto",
    customBudget: 1000000,
    cpfYears: 10,
    cpfPay: true,
    w: { value: 70, mrt: 85, lease: 55, schools: 45, amenities: 55, growth: 55 },
    compare: [],
    cmpOpen: false,
    tx: {
      open: false,
      town: "",
      flatType: "4",
      rows: [],
      loading: false,
      error: false,
      points: [],
      geo: {},
      geoLoading: false,
    },
    trend: { key: "", loading: false, rows: [] },
    txSizeFilter: "all",
    covAsk: "",
    mapBig: false,
    heatOn: false,
    f: {
      label: "",
      town: "Clementi",
      price: 750000,
      lease: 70,
      mrtWalk: 8,
      floor: "mid",
      school1km: false,
      unblocked: false,
      nearParents: false,
    },
    paste: "",
    parseMsg: "",
    shortlist: [],
    decisions: [],
    passingIdx: -1,
    passReason: "",
    workA: "Bugis",
    workB: "Novena",
    polFilter: "all",
    sumOpen: false,
    copied: false,
    setInp: (patch) => set((s) => ({ inp: { ...s.inp, ...patch } })),
    setBudgetMode: (budgetMode) => set({ budgetMode }),
    setCustomBudget: (customBudget) => set({ customBudget }),
    setCpfYears: (cpfYears) => set({ cpfYears }),
    setCpfPay: (cpfPay) => set({ cpfPay }),
    setW: (patch) => set((s) => ({ w: { ...s.w, ...patch } })),
    toggleCompare: (name) =>
      set((s) => ({
        compare: s.compare.includes(name)
          ? s.compare.filter((n) => n !== name)
          : s.compare.length >= 4
            ? s.compare
            : [...s.compare, name],
      })),
    removeCompare: (name) =>
      set((s) => ({ compare: s.compare.filter((n) => n !== name) })),
    setCmpOpen: (cmpOpen) => set({ cmpOpen }),
    openTx: (town) => {
      const ft = get().inp.flatType;
      const key = town + "|" + ft;
      fetchTrend(town, ft);
      const cached = txCache.get(key);
      const empty = { points: [], geo: {}, geoLoading: false };
      if (cached) {
        set({
          tx: {
            open: true, town, flatType: ft, rows: cached, loading: false, error: false,
            ...empty, geoLoading: cached.length > 0,
          },
        });
        if (cached.length) geocodeRows(cached, key);
        return;
      }
      set({ tx: { open: true, town, flatType: ft, rows: [], loading: true, error: false, ...empty } });
      fetch(`/api/resale?town=${encodeURIComponent(town)}&ft=${ft}&kind=recent`)
        .then(async (res) => {
          if (!res.ok) throw new Error(String(res.status));
          const json = await res.json();
          const rows: ResaleRecord[] = (json.records || []).slice(0, 25);
          txCache.set(key, rows);
          const cur = get().tx;
          if (!cur.open || cur.town !== town || cur.flatType !== ft) return;
          set({ tx: { ...cur, rows, loading: false, error: false, geoLoading: rows.length > 0 } });
          if (rows.length) geocodeRows(rows, key);
        })
        .catch(() => {
          const cur = get().tx;
          if (cur.open && cur.town === town && cur.flatType === ft) {
            set({ tx: { ...cur, rows: [], loading: false, error: true } });
          }
        });
    },
    closeTx: () => set((s) => ({ tx: { ...s.tx, open: false } })),
    setTxSizeFilter: (txSizeFilter) => set({ txSizeFilter }),
    setCovAsk: (covAsk) => set({ covAsk }),
    toggleMapBig: () => set((s) => ({ mapBig: !s.mapBig })),
    toggleHeat: () => set((s) => ({ heatOn: !s.heatOn })),
    // Load saved lists after mount (never during SSR) — like the prototype's
    // componentDidMount.
    hydrateShortlist: () => {
      const shortlist = readList<Flat>(LS_SHORTLIST);
      const decisions = readList<Decision>(LS_DECISIONS);
      set({
        ...(shortlist ? { shortlist } : {}),
        ...(decisions ? { decisions } : {}),
      });
    },
    setF: (patch) => set((s) => ({ f: { ...s.f, ...patch } })),
    setPaste: (paste) => set({ paste }),
    parsePaste: () => {
      const txt = get().paste;
      if (!txt.trim()) {
        set({ parseMsg: "Paste a listing summary first." });
        return;
      }
      const { upd, found } = parseListing(txt);
      if (!found.length) {
        set({ parseMsg: "Couldn't recognise price/lease/town in that text — fill the form manually." });
        return;
      }
      set((s) => ({
        f: { ...s.f, ...upd },
        parseMsg: "Filled: " + found.join(", ") + ". Review below, then add.",
      }));
    },
    addFlat: () => {
      const s = get();
      const fl = { ...s.f };
      if (!fl.label.trim()) fl.label = fl.town + " flat #" + (s.shortlist.length + 1);
      const shortlist = [...s.shortlist, fl];
      persist(LS_SHORTLIST, shortlist);
      set({ shortlist, f: { ...s.f, label: "" } });
    },
    removeFlat: (idx) => {
      const shortlist = get().shortlist.filter((_, i) => i !== idx);
      persist(LS_SHORTLIST, shortlist);
      set({ shortlist, passingIdx: -1, passReason: "" });
    },
    startPass: (idx) => set({ passingIdx: idx, passReason: "" }),
    setPassReason: (passReason) => set({ passReason }),
    cancelPass: () => set({ passingIdx: -1, passReason: "" }),
    confirmPass: (idx) => {
      const s = get();
      const fl = s.shortlist[idx];
      if (!fl) return;
      const entry: Decision = {
        flat: { ...fl },
        reason: s.passReason.trim() || "No reason recorded",
        date: new Date().toLocaleDateString("en-SG", { day: "numeric", month: "short", year: "numeric" }),
      };
      const decisions = [entry, ...s.decisions];
      const shortlist = s.shortlist.filter((_, i) => i !== idx);
      persist(LS_DECISIONS, decisions);
      persist(LS_SHORTLIST, shortlist);
      set({ decisions, shortlist, passingIdx: -1, passReason: "" });
    },
    restoreDecision: (idx) => {
      const s = get();
      const d = s.decisions[idx];
      if (!d) return;
      const shortlist = [...s.shortlist, d.flat];
      const decisions = s.decisions.filter((_, i) => i !== idx);
      persist(LS_SHORTLIST, shortlist);
      persist(LS_DECISIONS, decisions);
      set({ shortlist, decisions });
    },
    forgetDecision: (idx) => {
      const decisions = get().decisions.filter((_, i) => i !== idx);
      persist(LS_DECISIONS, decisions);
      set({ decisions });
    },
    setWorkA: (workA) => set({ workA }),
    setWorkB: (workB) => set({ workB }),
    setPolFilter: (polFilter) => set({ polFilter }),
    setSumOpen: (sumOpen) => set({ sumOpen }),
    setCopied: (copied) => set({ copied }),
  };
});
