import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import toast from "react-hot-toast";

const CAMPAIGNS = [
  { id: 1, name: "Kelani River Flood Relief",     loc: "Gampaha",   raised: 1800000, target: 3000000, donors: 480, statusLabel: "Active",   statusFg: "#2f6b41", statusBg: "#e3f0e6", tint: "linear-gradient(135deg,#4a7a9b,#2d5f7a)", typeIcon: "waves" },
  { id: 2, name: "Ratnapura Landslide Emergency", loc: "Ratnapura", raised: 920000,  target: 2500000, donors: 260, statusLabel: "Urgent",   statusFg: "#a8482a", statusBg: "#f7e7df", tint: "linear-gradient(135deg,#7a5a3a,#5a3a1a)", typeIcon: "landslide" },
  { id: 3, name: "Northern Drought Relief",       loc: "Vavuniya",  raised: 450000,  target: 1500000, donors: 130, statusLabel: "Pending",  statusFg: "#9a7423", statusBg: "#f4ecd6", tint: "linear-gradient(135deg,#c4a85a,#a08030)", typeIcon: "water_drop" },
  { id: 4, name: "Mannar Storm Surge Relief",     loc: "Mannar",    raised: 200000,  target: 800000,  donors: 74,  statusLabel: "Closed",   statusFg: "#5b665d", statusBg: "#eef1ec", tint: "linear-gradient(135deg,#5a7a6a,#3a5a4a)", typeIcon: "storm" },
];

function fmtLKR(n) {
  if (n >= 1000000) return `Rs ${(n / 1000000).toFixed(1)}M`;
  return `Rs ${(n / 1000).toFixed(0)}k`;
}

export default function MyCampaigns() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState(CAMPAIGNS);

  const handleClose = (id) => {
    setCampaigns((prev) => prev.map((c) => c.id === id ? { ...c, statusLabel: "Closed", statusFg: "#5b665d", statusBg: "#eef1ec" } : c));
    toast.success("Campaign closed");
  };

  return (
    <PortalLayout
      title="My campaigns"
      subtitle="Manage targets, status and reports."
      actions={
        <button onClick={() => navigate("/app/org/create")}
          style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 11, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="ms" style={{ fontSize: 19 }}>add</span>New campaign
        </button>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {campaigns.map((c) => {
          const pct = Math.round((c.raised / c.target) * 100);
          return (
            <div key={c.id} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20, display: "grid", gridTemplateColumns: "120px 1fr auto", gap: 20, alignItems: "center" }}>
              {/* Thumbnail */}
              <div style={{ height: 84, borderRadius: 12, background: c.tint, position: "relative" }}>
                <div style={{ position: "absolute", bottom: 7, left: 9 }}>
                  <span className="ms" style={{ fontSize: 18, color: "#fff" }}>{c.typeIcon}</span>
                </div>
              </div>

              {/* Details */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 19, fontWeight: 600, margin: 0 }}>{c.name}</h3>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: c.statusFg, background: c.statusBg, padding: "3px 9px", borderRadius: 999 }}>{c.statusLabel}</span>
                </div>
                <div style={{ fontSize: 12.5, color: "#7c857d", marginBottom: 9 }}>{c.loc} · {c.donors.toLocaleString()} donors</div>
                <div style={{ height: 7, background: "#eef1ec", borderRadius: 6, overflow: "hidden", maxWidth: 380 }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: "#618764", borderRadius: 6 }} />
                </div>
                <div style={{ fontSize: 12.5, color: "#7c857d", marginTop: 6 }}>
                  <b style={{ color: "#2f4a33" }}>{fmtLKR(c.raised)}</b> of {fmtLKR(c.target)} · {pct}%
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <button onClick={() => toast.success("Edit coming soon")}
                  style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", display: "flex", alignItems: "center", gap: 7 }}>
                  <span className="ms" style={{ fontSize: 16 }}>edit</span>Edit
                </button>
                <button onClick={() => toast.success("Report downloading…")}
                  style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", display: "flex", alignItems: "center", gap: 7 }}>
                  <span className="ms" style={{ fontSize: 16 }}>download</span>Report
                </button>
                <button onClick={() => handleClose(c.id)} disabled={c.statusLabel === "Closed"}
                  style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: c.statusLabel === "Closed" ? "default" : "pointer", color: "#5b665d", display: "flex", alignItems: "center", gap: 7, opacity: c.statusLabel === "Closed" ? 0.5 : 1 }}>
                  <span className="ms" style={{ fontSize: 16 }}>archive</span>Close
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </PortalLayout>
  );
}
