import { useEffect, useRef, useState } from "react";
import { GoogleMap, MarkerF, InfoWindowF, useJsApiLoader } from "@react-google-maps/api";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchMapData } from "../../services/adminService.js";
import { fetchCampaigns } from "../../services/campaignService.js";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
const SRI_LANKA_DEFAULT_CENTER = { lat: 7.8731, lng: 80.7718 }; // used only until geocoding resolves

const containerStyle = { width: "100%", height: 480 };

// Geocoding results don't change, so cache them for the life of the tab
// instead of re-calling the Geocoding API on every fetch/render.
const geocodeCache = new Map();

function geocodeDistrict(geocoder, district) {
  if (geocodeCache.has(district)) return Promise.resolve(geocodeCache.get(district));
  return new Promise((resolve) => {
    geocoder.geocode({ address: `${district} District, Sri Lanka` }, (results, status) => {
      const pos = status === "OK" && results[0]
        ? { lat: results[0].geometry.location.lat(), lng: results[0].geometry.location.lng() }
        : null;
      geocodeCache.set(district, pos);
      resolve(pos);
    });
  });
}

const TYPE_ICONS = { Flood: "waves", Landslide: "landslide", Cyclone: "cyclone", Drought: "water_drop", Storm: "storm" };

const fmt = (n) => n >= 1000000 ? `Rs ${(n / 1000000).toFixed(1)}M` : `Rs ${(n / 1000).toFixed(0)}k`;

function severityOf(d) {
  const fundedRatio = d.target > 0 ? d.raised / d.target : 1;
  if (d.urgentCount > 0) return { label: "Critical", color: "#a8482a" };
  if (fundedRatio < 0.5) return { label: "High", color: "#9a7423" };
  return { label: "Stable", color: "#46714b" };
}

const urgStyle = (status) =>
  status === "urgent"
    ? { label: "Critical", fg: "#a8482a", bg: "#f7e7df" }
    : { label: "Active",   fg: "#2f6b41", bg: "#e3f0e6" };

export default function DisasterMap() {
  const { isLoaded, loadError } = useJsApiLoader({
    id: "saviya-google-map",
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
  });
  const [active, setActive]       = useState(null);
  const [positions, setPositions] = useState({});
  const geocoderRef = useRef(null);

  const { data: mapData }   = useFetch(fetchMapData);
  const { data: campaigns } = useFetch(() => fetchCampaigns(null));

  useEffect(() => {
    if (!isLoaded || !mapData?.length) return;
    if (!geocoderRef.current) geocoderRef.current = new window.google.maps.Geocoder();

    let cancelled = false;
    Promise.all(mapData.map((d) => geocodeDistrict(geocoderRef.current, d._id).then((pos) => [d._id, pos])))
      .then((entries) => {
        if (cancelled) return;
        setPositions(Object.fromEntries(entries.filter(([, pos]) => pos)));
      });
    return () => { cancelled = true; };
  }, [isLoaded, mapData]);

  const zones = (mapData || [])
    .filter((d) => positions[d._id])
    .map((d) => ({ ...d, ...severityOf(d), pos: positions[d._id] }));

  const counts = {
    Critical: zones.filter((z) => z.label === "Critical").length,
    High:     zones.filter((z) => z.label === "High").length,
    Stable:   zones.filter((z) => z.label === "Stable").length,
  };

  const activeZones = (campaigns || []).slice(0, 8);

  return (
    <PortalLayout title="Disaster map" subtitle="Active disasters with severity colour-coding, campaign pins and relief centres.">
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18 }}>
        {/* Map */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ position: "relative", height: 480 }}>
            {!GOOGLE_MAPS_API_KEY && (
              <div style={{ height: "100%", display: "grid", placeItems: "center", padding: 24, textAlign: "center", color: "#8a948b", fontSize: 13.5 }}>
                Google Maps API key not configured.<br />Set <code>VITE_GOOGLE_MAPS_API_KEY</code> in <code>Frontend/.env</code>.
              </div>
            )}
            {GOOGLE_MAPS_API_KEY && loadError && (
              <div style={{ height: "100%", display: "grid", placeItems: "center", padding: 24, textAlign: "center", color: "#a8482a", fontSize: 13.5 }}>
                Failed to load Google Maps. Check the API key and that "Maps JavaScript API" is enabled in Google Cloud Console.
              </div>
            )}
            {GOOGLE_MAPS_API_KEY && !loadError && !isLoaded && (
              <div style={{ height: "100%", display: "grid", placeItems: "center", color: "#8a948b", fontSize: 13.5 }}>Loading map…</div>
            )}
            {GOOGLE_MAPS_API_KEY && isLoaded && (
              <GoogleMap mapContainerStyle={containerStyle} center={SRI_LANKA_DEFAULT_CENTER} zoom={7.3}>
                {zones.map((z) => (
                  <MarkerF
                    key={z._id}
                    position={z.pos}
                    onClick={() => setActive(z)}
                    icon={{
                      path: window.google.maps.SymbolPath.CIRCLE,
                      fillColor: z.color,
                      fillOpacity: 1,
                      strokeColor: "#fff",
                      strokeWeight: 2,
                      scale: 8 + Math.min(z.campaigns, 6) * 1.5,
                    }}
                  />
                ))}
                {active && (
                  <InfoWindowF position={active.pos} onCloseClick={() => setActive(null)}>
                    <div style={{ fontFamily: "'Hanken Grotesk',sans-serif", minWidth: 160 }}>
                      <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 4 }}>{active._id}</div>
                      <div style={{ fontSize: 12, color: active.color, fontWeight: 600, marginBottom: 6 }}>{active.label}</div>
                      <div style={{ fontSize: 12, color: "#5b665d" }}>{active.campaigns} active campaign{active.campaigns === 1 ? "" : "s"}</div>
                      <div style={{ fontSize: 12, color: "#5b665d" }}>{fmt(active.raised)} raised of {fmt(active.target)}</div>
                    </div>
                  </InfoWindowF>
                )}
              </GoogleMap>
            )}

            {/* Legend */}
            {GOOGLE_MAPS_API_KEY && isLoaded && (
              <div style={{ position: "absolute", left: 16, bottom: 16, background: "rgba(255,255,255,.95)", borderRadius: 11, padding: "11px 14px", fontSize: 12, display: "flex", flexDirection: "column", gap: 7 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 7 }}><span style={{ width: 10, height: 10, borderRadius: "50%", background: "#a8482a", display: "inline-block" }} />Critical · {counts.Critical} zones</span>
                <span style={{ display: "flex", alignItems: "center", gap: 7 }}><span style={{ width: 10, height: 10, borderRadius: "50%", background: "#9a7423", display: "inline-block" }} />High · {counts.High} zones</span>
                <span style={{ display: "flex", alignItems: "center", gap: 7 }}><span style={{ width: 10, height: 10, borderRadius: "50%", background: "#46714b", display: "inline-block" }} />Stable · {counts.Stable} zones</span>
              </div>
            )}
          </div>
        </div>

        {/* Active zones list */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20, overflowY: "auto", maxHeight: 500 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 6px" }}>Active zones</h3>
          {activeZones.length === 0 && (
            <div style={{ padding: 16, color: "#8a948b", fontSize: 13.5 }}>No active campaigns.</div>
          )}
          {activeZones.map((c) => {
            const urg = urgStyle(c.status);
            return (
              <div key={c._id} style={{ display: "flex", alignItems: "center", gap: 13, padding: "13px 0", borderTop: "1px solid #eef1ec" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "#3c5a40", display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <span className="ms" style={{ fontSize: 18, color: "#fff" }}>{TYPE_ICONS[c.type] || "campaign"}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.title}</div>
                  <div style={{ fontSize: 12, color: "#8a948b" }}>{c.district}</div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 600, color: urg.fg, background: urg.bg, padding: "3px 9px", borderRadius: 999, whiteSpace: "nowrap" }}>{urg.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </PortalLayout>
  );
}
