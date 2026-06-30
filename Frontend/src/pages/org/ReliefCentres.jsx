import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";

const CENTRES = [
  { id: 1, name: "Sarvodaya HQ",       area: "Moratuwa",    dist: "12 km",  detail: "2,400 food packs · 300 medical kits · 80 volunteers on site", status: "Your centre",      sf: "#2f4a33",  sb: "#e6efe6", pin: "#2f4a33", left: "48%", top: "62%" },
  { id: 2, name: "Gampaha Relief Post", area: "Gampaha",     dist: "28 km",  detail: "Surplus: 800 food packs · Needs: blankets, drinking water",     status: "Has surplus",      sf: "#2f6b41",  sb: "#e3f0e6", pin: "#46714b", left: "55%", top: "38%" },
  { id: 3, name: "Ratnapura Camp",      area: "Ratnapura",   dist: "64 km",  detail: "Critical: rice, ORS packets · 140 families displaced",           status: "Needs supplies",   sf: "#9a7423",  sb: "#f4ecd6", pin: "#9a7423", left: "34%", top: "70%" },
  { id: 4, name: "Colombo South Hub",   area: "Wellawatte",  dist: "8 km",   detail: "Surplus: clothes, blankets · Capacity: 600 beneficiaries",        status: "Has surplus",      sf: "#2f6b41",  sb: "#e3f0e6", pin: "#46714b", left: "44%", top: "58%" },
  { id: 5, name: "Kalutara Station",    area: "Kalutara",    dist: "45 km",  detail: "Needs: medicine, first-aid · 230 evacuees registered",            status: "Needs supplies",   sf: "#9a7423",  sb: "#f4ecd6", pin: "#9a7423", left: "40%", top: "76%" },
];

export default function ReliefCentres() {
  return (
    <PortalLayout
      title="Nearby relief centres"
      subtitle="Registered centres that can share or receive surplus supplies. Coordinate transfers to balance stock across zones."
    >
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18 }}>
        {/* Map */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ background: "#212a24", color: "#fff", padding: "14px 18px", display: "flex", alignItems: "center", gap: 9 }}>
            <span className="ms" style={{ fontSize: 18, color: "#9ec3a2" }}>pin_drop</span>
            <span style={{ fontWeight: 600, fontSize: 14.5 }}>Relief centre network · Western Province</span>
            <span style={{ marginLeft: "auto", fontSize: 11.5, color: "#a9b4aa" }}>{CENTRES.length} centres</span>
          </div>
          <div style={{ position: "relative", height: 440, background: "radial-gradient(120% 80% at 40% 30%,#dfe8da 0%,#cdd9c8 55%,#bcccb8 100%)" }}>
            {/* Sri Lanka shape */}
            <div style={{ position: "absolute", left: "26%", top: "8%", width: "50%", height: "84%", background: "linear-gradient(160deg,#a9c4a0,#86a87e)", borderRadius: "46% 54% 50% 50% / 42% 40% 60% 58%", boxShadow: "inset 0 0 40px rgba(60,90,64,.25)" }} />

            {/* Centre pins */}
            {CENTRES.map((c) => (
              <div key={c.id} style={{ position: "absolute", left: c.left, top: c.top, transform: "translate(-50%,-50%)", textAlign: "center" }}>
                <div style={{ width: 16, height: 16, background: c.pin, border: "2.5px solid #fff", borderRadius: "50%", boxShadow: "0 2px 8px rgba(0,0,0,.3)", margin: "0 auto" }} />
                <div style={{ fontSize: 10.5, fontWeight: 600, color: "#2f4a33", marginTop: 3, textShadow: "0 1px 2px rgba(255,255,255,.85)", whiteSpace: "nowrap" }}>{c.name}</div>
              </div>
            ))}

            {/* Legend */}
            <div style={{ position: "absolute", left: 16, bottom: 16, background: "rgba(255,255,255,.95)", borderRadius: 11, padding: "11px 14px", fontSize: 12, display: "flex", flexDirection: "column", gap: 7 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 7 }}><span style={{ width: 10, height: 10, borderRadius: "50%", background: "#46714b", display: "inline-block" }} />Has surplus to share</span>
              <span style={{ display: "flex", alignItems: "center", gap: 7 }}><span style={{ width: 10, height: 10, borderRadius: "50%", background: "#9a7423", display: "inline-block" }} />Needs supplies</span>
              <span style={{ display: "flex", alignItems: "center", gap: 7 }}><span style={{ width: 10, height: 10, borderRadius: "50%", background: "#2f4a33", display: "inline-block" }} />Your centre</span>
            </div>
          </div>
        </div>

        {/* Centre list */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20, overflowY: "auto", maxHeight: 500 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 6px" }}>Centres & supply status</h3>
          {CENTRES.map((c) => (
            <div key={c.id} style={{ padding: "14px 0", borderTop: "1px solid #eef1ec" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 5 }}>
                <span className="ms" style={{ fontSize: 18, color: c.pin }}>warehouse</span>
                <span style={{ fontWeight: 600, fontSize: 14, flex: 1, minWidth: 0 }}>{c.name}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: c.sf, background: c.sb, padding: "3px 9px", borderRadius: 999, whiteSpace: "nowrap" }}>{c.status}</span>
              </div>
              <div style={{ fontSize: 12, color: "#8a948b", marginBottom: 6 }}>{c.area} · {c.dist}</div>
              <div style={{ fontSize: 12.5, color: "#5b665d", marginBottom: 10 }}>{c.detail}</div>
              <button onClick={() => toast.success(`Coordinating transfer with ${c.name}…`)}
                style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "7px 13px", font: "600 12.5px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", display: "flex", alignItems: "center", gap: 6 }}>
                <span className="ms" style={{ fontSize: 15 }}>swap_horiz</span>Coordinate transfer
              </button>
            </div>
          ))}
        </div>
      </div>
    </PortalLayout>
  );
}
