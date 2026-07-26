import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { GoogleMap, MarkerF, InfoWindowF, useJsApiLoader } from "@react-google-maps/api";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { fetchNearbyOrganisations, updateOrgLocation } from "../../services/organisationService.js";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
const SRI_LANKA_CENTER = { lat: 7.8731, lng: 80.7718 };
const SEARCH_RADIUS_KM = 200;

export default function ReliefCentres() {
  const { user, updateUser } = useAuth();
  const { isLoaded, loadError } = useJsApiLoader({ id: "saviya-google-map", googleMapsApiKey: GOOGLE_MAPS_API_KEY });
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(null);
  const [locating, setLocating] = useState(false);

  const myCoords = user?.location?.coordinates; // [lng, lat]
  const myLat = myCoords?.[1];
  const myLng = myCoords?.[0];
  const center = myCoords ? { lat: myLat, lng: myLng } : SRI_LANKA_CENTER;

  useEffect(() => {
    if (myLat == null || myLng == null) return;
    setLoading(true);
    fetchNearbyOrganisations(myLat, myLng, SEARCH_RADIUS_KM)
      .then((orgs) => setCentres(orgs.filter((o) => o._id !== user._id)))
      .catch(() => toast.error("Failed to load nearby relief centres"))
      .finally(() => setLoading(false));
  }, [myLat, myLng, user?._id]);

  const shareLocation = () => {
    if (!navigator.geolocation) { toast.error("Geolocation not supported in this browser"); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const saved = await updateOrgLocation(pos.coords.latitude, pos.coords.longitude);
          updateUser({ location: saved });
          toast.success("Location saved");
        } catch (err) {
          toast.error(err.response?.data?.message || "Failed to save location");
        } finally {
          setLocating(false);
        }
      },
      () => { toast.error("Couldn't get your location — check browser permissions"); setLocating(false); },
      { timeout: 8000 }
    );
  };

  return (
    <PortalLayout
      title="Nearby relief centres"
      subtitle="Verified organisations near you that can share or receive surplus supplies."
    >
      {!myCoords && (
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20, marginBottom: 18, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 4 }}>Set your relief centre's location</div>
            <div style={{ fontSize: 13, color: "#7c857d" }}>We need this to show which verified organisations are near you.</div>
          </div>
          <button onClick={shareLocation} disabled={locating}
            style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 10, padding: "11px 18px", font: "600 13.5px 'Hanken Grotesk'", cursor: locating ? "default" : "pointer", whiteSpace: "nowrap" }}>
            {locating ? "Locating…" : "Share my location"}
          </button>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18 }}>
        {/* Map */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ background: "#212a24", color: "#fff", padding: "14px 18px", display: "flex", alignItems: "center", gap: 9 }}>
            <span className="ms" style={{ fontSize: 18, color: "#9ec3a2" }}>pin_drop</span>
            <span style={{ fontWeight: 600, fontSize: 14.5 }}>Relief centre network</span>
            <span style={{ marginLeft: "auto", fontSize: 11.5, color: "#a9b4aa" }}>{centres.length} nearby</span>
          </div>
          <div style={{ position: "relative", height: 440 }}>
            {!GOOGLE_MAPS_API_KEY && (
              <div style={{ height: "100%", display: "grid", placeItems: "center", padding: 24, textAlign: "center", color: "#8a948b", fontSize: 13.5 }}>
                Map unavailable — Google Maps API key not configured.
              </div>
            )}
            {GOOGLE_MAPS_API_KEY && loadError && (
              <div style={{ height: "100%", display: "grid", placeItems: "center", padding: 24, textAlign: "center", color: "#a8482a", fontSize: 13.5 }}>
                Failed to load Google Maps.
              </div>
            )}
            {GOOGLE_MAPS_API_KEY && !loadError && !isLoaded && (
              <div style={{ height: "100%", display: "grid", placeItems: "center", color: "#8a948b", fontSize: 13.5 }}>Loading map…</div>
            )}
            {GOOGLE_MAPS_API_KEY && isLoaded && (
              <GoogleMap mapContainerStyle={{ width: "100%", height: "100%" }} center={center} zoom={myCoords ? 9.5 : 7.4}>
                {myCoords && (
                  <MarkerF
                    position={center}
                    onClick={() => setActive({ name: "Your centre", mine: true, pos: center })}
                    icon={{ path: window.google.maps.SymbolPath.CIRCLE, fillColor: "#2f4a33", fillOpacity: 1, strokeColor: "#fff", strokeWeight: 2, scale: 10 }}
                  />
                )}
                {centres.filter((c) => c.location?.coordinates).map((c) => {
                  const pos = { lat: c.location.coordinates[1], lng: c.location.coordinates[0] };
                  return (
                    <MarkerF
                      key={c._id}
                      position={pos}
                      onClick={() => setActive({ name: c.orgName, district: c.district, distanceKm: c.distanceKm, pos })}
                      icon={{ path: window.google.maps.SymbolPath.CIRCLE, fillColor: "#46714b", fillOpacity: 1, strokeColor: "#fff", strokeWeight: 2, scale: 8 }}
                    />
                  );
                })}
                {active && (
                  <InfoWindowF position={active.pos} onCloseClick={() => setActive(null)}>
                    <div style={{ fontFamily: "'Hanken Grotesk',sans-serif", minWidth: 140 }}>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{active.name}</div>
                      <div style={{ fontSize: 11.5, color: "#5b665d" }}>
                        {active.mine ? "Your relief centre" : `${active.district || ""}${active.distanceKm != null ? ` · ${active.distanceKm} km away` : ""}`}
                      </div>
                    </div>
                  </InfoWindowF>
                )}
              </GoogleMap>
            )}
            {/* Legend */}
            {GOOGLE_MAPS_API_KEY && isLoaded && (
              <div style={{ position: "absolute", left: 14, bottom: 14, background: "rgba(255,255,255,.94)", borderRadius: 10, padding: "9px 12px", fontSize: 11.5, display: "flex", gap: 14, pointerEvents: "none" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 9, height: 9, borderRadius: "50%", background: "#2f4a33", display: "inline-block" }} />Your centre</span>
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 9, height: 9, borderRadius: "50%", background: "#46714b", display: "inline-block" }} />Verified org</span>
              </div>
            )}
          </div>
        </div>

        {/* Centre list */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20, overflowY: "auto", maxHeight: 500 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 6px" }}>Nearby centres</h3>
          {!myCoords && (
            <div style={{ padding: 16, color: "#8a948b", fontSize: 13 }}>Set your location to see nearby centres.</div>
          )}
          {myCoords && loading && (
            <div style={{ padding: 16, color: "#8a948b", fontSize: 13 }}>Loading…</div>
          )}
          {myCoords && !loading && centres.length === 0 && (
            <div style={{ padding: 16, color: "#8a948b", fontSize: 13 }}>No other verified organisations found within {SEARCH_RADIUS_KM}km.</div>
          )}
          {centres.map((c) => (
            <div key={c._id} style={{ padding: "14px 0", borderTop: "1px solid #eef1ec" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 5 }}>
                <span className="ms" style={{ fontSize: 18, color: "#46714b" }}>warehouse</span>
                <span style={{ fontWeight: 600, fontSize: 14, flex: 1, minWidth: 0 }}>{c.orgName}</span>
              </div>
              <div style={{ fontSize: 12, color: "#8a948b", marginBottom: 10 }}>{c.district} · {c.distanceKm} km away</div>
              <button
                onClick={() => toast("Direct coordination isn't available yet — reach out via their contact details", { icon: "🚧" })}
                style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "7px 13px", font: "600 12.5px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", display: "flex", alignItems: "center", gap: 6 }}
              >
                <span className="ms" style={{ fontSize: 15 }}>swap_horiz</span>Coordinate transfer
              </button>
            </div>
          ))}
        </div>
      </div>
    </PortalLayout>
  );
}
