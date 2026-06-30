import { useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";

const INITIAL_CAMPAIGNS = [
  { id: 1, name: "Emergency Flood Relief — Matara",       org: "Sewa Lanka Foundation", type: "Flood",    target: 2000000, date: "28 Jun 2026", flagStr: "Verified org",  flagFg: "#2f6b41", flagBg: "#e3f0e6" },
  { id: 2, name: "Drought Relief — Vavuniya District",    org: "Hope Aid Sri Lanka",    type: "Drought",  target: 1500000, date: "27 Jun 2026", flagStr: "New org",       flagFg: "#9a7423", flagBg: "#f4ecd6" },
  { id: 3, name: "Cyclone Preparedness — Jaffna",         org: "Sarvodaya",             type: "Cyclone",  target: 3000000, date: "25 Jun 2026", flagStr: "Verified org",  flagFg: "#2f6b41", flagBg: "#e3f0e6" },
  { id: 4, name: "Landslide Emergency — Nuwara Eliya",    org: "Rebuild Lanka",         type: "Landslide",target: 1800000, date: "24 Jun 2026", flagStr: "Needs review",  flagFg: "#a8482a", flagBg: "#f7e7df" },
];

function fmtTarget(n) {
  if (n >= 1000000) return `Rs ${(n / 1000000).toFixed(1)}M`;
  return `Rs ${(n / 1000).toFixed(0)}k`;
}

export default function ApproveCampaigns() {
  const [campaigns, setCampaigns] = useState(INITIAL_CAMPAIGNS);

  const approve = (id) => {
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
    toast.success("Campaign approved and published");
  };

  const requestChanges = (id) => {
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
    toast.success("Change request sent to organisation");
  };

  return (
    <PortalLayout title="Approve campaigns" subtitle="Review every campaign before it goes live to donors.">
      {campaigns.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 48, textAlign: "center", color: "#8a948b" }}>
          <span className="ms" style={{ fontSize: 40, display: "block", marginBottom: 12 }}>check_circle</span>
          <div style={{ fontSize: 15, fontWeight: 600 }}>All campaigns reviewed</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {campaigns.map((c) => (
            <div key={c.id} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20, display: "grid", gridTemplateColumns: "1fr auto", gap: 18, alignItems: "center" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 5 }}>
                  <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: 0 }}>{c.name}</h3>
                  <span style={{ fontSize: 11, fontWeight: 600, color: c.flagFg, background: c.flagBg, padding: "3px 9px", borderRadius: 999 }}>{c.flagStr}</span>
                </div>
                <div style={{ display: "flex", gap: 16, fontSize: 13, color: "#6b756d", flexWrap: "wrap" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span className="ms" style={{ fontSize: 15 }}>corporate_fare</span>{c.org}
                  </span>
                  <span>{c.type}</span>
                  <span>Target {fmtTarget(c.target)}</span>
                  <span>Submitted {c.date}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 9 }}>
                <button onClick={() => requestChanges(c.id)}
                  style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "9px 14px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a" }}>
                  Request changes
                </button>
                <button onClick={() => approve(c.id)}
                  style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>
                  Approve & publish
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}
