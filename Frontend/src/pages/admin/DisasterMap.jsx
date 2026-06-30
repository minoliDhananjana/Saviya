import PortalLayout from "../../components/layout/PortalLayout.jsx";

const MAP_PINS = [
  { city: "Gampaha",      left: "44%", top: "40%", sev: "#a8482a", size: 18 },
  { city: "Ratnapura",    left: "36%", top: "62%", sev: "#a8482a", size: 18 },
  { city: "Colombo",      left: "40%", top: "50%", sev: "#9a7423", size: 14 },
  { city: "Kalutara",     left: "38%", top: "66%", sev: "#9a7423", size: 14 },
  { city: "Jaffna",       left: "48%", top: "8%",  sev: "#a8482a", size: 16 },
  { city: "Mannar",       left: "36%", top: "20%", sev: "#9a7423", size: 13 },
  { city: "Vavuniya",     left: "46%", top: "25%", sev: "#9a7423", size: 13 },
  { city: "Kandy",        left: "48%", top: "42%", sev: "#46714b", size: 12 },
  { city: "Matara",       left: "44%", top: "82%", sev: "#46714b", size: 12 },
];

const ACTIVE_ZONES = [
  { id: 1, name: "Kelani River Flood Relief",     loc: "Gampaha",  urgLabel: "Critical", urgFg: "#a8482a", urgBg: "#f7e7df", tint: "linear-gradient(135deg,#4a7a9b,#2d5f7a)", typeIcon: "waves" },
  { id: 2, name: "Ratnapura Landslide Emergency", loc: "Ratnapura",urgLabel: "Critical", urgFg: "#a8482a", urgBg: "#f7e7df", tint: "linear-gradient(135deg,#7a5a3a,#5a3a1a)", typeIcon: "landslide" },
  { id: 3, name: "Northern Drought Relief",       loc: "Vavuniya", urgLabel: "High",     urgFg: "#9a7423", urgBg: "#f4ecd6", tint: "linear-gradient(135deg,#c4a85a,#a08030)", typeIcon: "water_drop" },
  { id: 4, name: "Jaffna Cyclone Preparedness",   loc: "Jaffna",   urgLabel: "High",     urgFg: "#9a7423", urgBg: "#f4ecd6", tint: "linear-gradient(135deg,#5a7a9b,#3a5a7a)", typeIcon: "cyclone" },
  { id: 5, name: "Mannar Storm Surge Relief",     loc: "Mannar",   urgLabel: "Stable",   urgFg: "#2f6b41", urgBg: "#e3f0e6", tint: "linear-gradient(135deg,#5a7a6a,#3a5a4a)", typeIcon: "storm" },
  { id: 6, name: "Matara Flood Recovery",         loc: "Matara",   urgLabel: "Stable",   urgFg: "#2f6b41", urgBg: "#e3f0e6", tint: "linear-gradient(135deg,#4a7a9b,#2d5f7a)", typeIcon: "waves" },
];

export default function DisasterMap() {
  return (
    <PortalLayout title="Disaster map" subtitle="Active disasters with severity colour-coding, campaign pins and relief centres.">
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18 }}>
        {/* Map */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ position: "relative", height: 480, background: "radial-gradient(120% 80% at 40% 30%,#dfe8da 0%,#cdd9c8 55%,#bcccb8 100%)" }}>
            {/* Sri Lanka island shape */}
            <div style={{ position: "absolute", left: "30%", top: "6%", width: "42%", height: "88%", background: "linear-gradient(160deg,#a9c4a0,#86a87e)", borderRadius: "48% 52% 46% 54% / 40% 38% 62% 60%", boxShadow: "inset 0 0 40px rgba(60,90,64,.25)" }} />

            {/* Disaster pins */}
            {MAP_PINS.map((p) => (
              <div key={p.city} style={{ position: "absolute", left: p.left, top: p.top, transform: "translate(-50%,-50%)", textAlign: "center" }}>
                <div style={{ width: p.size, height: p.size, background: p.sev, border: "2.5px solid #fff", borderRadius: "50%", boxShadow: "0 2px 8px rgba(0,0,0,.3)", margin: "0 auto" }} />
                <div style={{ fontSize: 10.5, fontWeight: 600, color: "#2f4a33", marginTop: 3, textShadow: "0 1px 2px rgba(255,255,255,.8)", whiteSpace: "nowrap" }}>{p.city}</div>
              </div>
            ))}

            {/* Legend */}
            <div style={{ position: "absolute", left: 16, bottom: 16, background: "rgba(255,255,255,.95)", borderRadius: 11, padding: "11px 14px", fontSize: 12, display: "flex", flexDirection: "column", gap: 7 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 7 }}><span style={{ width: 10, height: 10, borderRadius: "50%", background: "#a8482a", display: "inline-block" }} />Critical · 3 zones</span>
              <span style={{ display: "flex", alignItems: "center", gap: 7 }}><span style={{ width: 10, height: 10, borderRadius: "50%", background: "#9a7423", display: "inline-block" }} />High · 4 zones</span>
              <span style={{ display: "flex", alignItems: "center", gap: 7 }}><span style={{ width: 10, height: 10, borderRadius: "50%", background: "#46714b", display: "inline-block" }} />Stable · 2 zones</span>
            </div>
          </div>
        </div>

        {/* Active zones list */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20, overflowY: "auto", maxHeight: 500 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 6px" }}>Active zones</h3>
          {ACTIVE_ZONES.map((c) => (
            <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 13, padding: "13px 0", borderTop: "1px solid #eef1ec" }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: c.tint, display: "grid", placeItems: "center", flexShrink: 0 }}>
                <span className="ms" style={{ fontSize: 18, color: "#fff" }}>{c.typeIcon}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</div>
                <div style={{ fontSize: 12, color: "#8a948b" }}>{c.loc}</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, color: c.urgFg, background: c.urgBg, padding: "3px 9px", borderRadius: 999, whiteSpace: "nowrap" }}>{c.urgLabel}</span>
            </div>
          ))}
        </div>
      </div>
    </PortalLayout>
  );
}
