"use client";

// Drawer map, ported from the prototype's initMap()/updateMarkers(): OneMap
// tiles, one dark price pill per geocoded sale (colored by price bucket),
// optional 320m heatmap circles, and an enlarge toggle that also widens the
// drawer (TxDrawer reads mapBig for its width). Loaded with next/dynamic
// (ssr: false) — Leaflet touches `window` at import time.

import { useEffect } from "react";
import L from "leaflet";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { usePlanner } from "@/store/usePlanner";
import type { SalePoint } from "@/lib/salesAnalytics";

const LEGEND = [
  { color: "#2E7D46", label: "≤ $700k" },
  { color: "#B07A1F", label: "$700–850k" },
  { color: "#C8402F", label: "$850k–1M" },
  { color: "#1A1D1F", label: "> $1M" },
];

function fitAll(map: L.Map, points: SalePoint[]) {
  if (!points.length) return;
  map.fitBounds(
    points.map((p) => [p.lat, p.lng] as [number, number]),
    { padding: [30, 30], maxZoom: 16 },
  );
}

// Re-measures and refits imperatively: on mount (the drawer is still animating
// in), whenever points stream in from the geocoder, and after the .35s
// enlarge/shrink transition finishes.
function MapController({ points, mapBig }: { points: SalePoint[]; mapBig: boolean }) {
  const map = useMap();
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      map.invalidateSize();
      fitAll(map, points);
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, points]);
  useEffect(() => {
    const id = setTimeout(() => {
      map.invalidateSize();
      fitAll(map, points);
    }, 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, mapBig]);
  return null;
}

function pillIcon(p: SalePoint): L.DivIcon {
  return L.divIcon({
    className: "",
    iconSize: [0, 0],
    html: '<div class="px-pill" style="background:' + p.color + '">' + p.priceFmt + "</div>",
  });
}

export default function MapCard() {
  const { tx, mapBig, heatOn, toggleMapBig, toggleHeat } = usePlanner();
  const points = tx.points;

  const geoStatus = tx.geoLoading
    ? "Locating blocks…"
    : points.length
      ? points.length + " of " + tx.rows.length + " sales mapped"
      : "";

  return (
    <div className="mt-4">
      <div className="relative">
        <div
          className="z-0 overflow-hidden rounded-xl border border-card-border bg-beige"
          style={{
            height: mapBig ? "min(62vh, 640px)" : "300px",
            transition: "height .35s cubic-bezier(.22,1,.36,1)",
          }}
        >
          <MapContainer
            center={[1.352, 103.82]}
            zoom={12}
            minZoom={11}
            maxZoom={19}
            scrollWheelZoom
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              url="https://www.onemap.gov.sg/maps/tiles/Default/{z}/{x}/{y}.png"
              minZoom={11}
              maxZoom={19}
              attribution="OneMap © Singapore Land Authority · Map data © contributors"
            />
            <MapController points={points} mapBig={mapBig} />
            {heatOn &&
              points.map((p, i) => (
                <Circle
                  key={"h" + i}
                  center={[p.lat, p.lng]}
                  radius={320}
                  interactive={false}
                  pathOptions={{ stroke: false, fillColor: p.color, fillOpacity: 0.16 }}
                />
              ))}
            {points.map((p, i) => (
              <Marker key={i} position={[p.lat, p.lng]} icon={pillIcon(p)}>
                <Popup>
                  <strong>{p.addr}</strong>
                  <br />
                  {p.detail}
                  {p.mrt && (
                    <>
                      <br />
                      {p.mrt}
                    </>
                  )}
                  <br />
                  <strong>${Math.round(p.price).toLocaleString("en-SG")}</strong>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
        <div className="absolute right-2.5 top-2.5 z-[400] flex gap-2">
          <button
            onClick={toggleHeat}
            className="cursor-pointer rounded-lg border border-sand px-3 py-[7px] text-[12px] font-bold shadow-[0_2px_8px_rgba(0,0,0,.15)]"
            style={
              heatOn
                ? { background: "#1A1D1F", color: "#FFFDF8" }
                : { background: "#FFFDF8", color: "#1A1D1F" }
            }
          >
            {heatOn ? "◉ Heatmap on" : "○ Heatmap"}
          </button>
          <button
            onClick={toggleMapBig}
            className="cursor-pointer rounded-lg border border-sand bg-card px-3 py-[7px] text-[12px] font-bold text-ink shadow-[0_2px_8px_rgba(0,0,0,.15)]"
          >
            {mapBig ? "⤡ Shrink map" : "⤢ Enlarge map"}
          </button>
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-body">
        {LEGEND.map((l) => (
          <span key={l.label}>
            <span
              className="mr-1 inline-block h-[9px] w-[9px] rounded-full"
              style={{ background: l.color }}
            />
            {l.label}
          </span>
        ))}
        <span className="ml-auto text-faint">{geoStatus}</span>
      </div>
    </div>
  );
}
