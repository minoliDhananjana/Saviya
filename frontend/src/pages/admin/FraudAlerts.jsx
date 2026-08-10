import { useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";

const INITIAL_ALERTS = [
  {
    id: 1,
    title: "Duplicate donation pattern detected",
    sev: "Critical",
    sf: "#C62828", sb: "#FBE9E9",
    org: "Rebuild Lanka",
    detail: "14 donations from the same IP within 2 hours — possible bot activity",
  },
  {
    id: 2,
    title: "Abnormal fund withdrawal volume",
    sev: "High",
    sf: "#F28C28", sb: "#FFF1E3",
    org: "Hope Aid Sri Lanka",
    detail: "Rs 480,000 withdrawn in a single day — 3× the 30-day average",
  },
  {
    id: 3,
    title: "Unverified bank account activity",
    sev: "High",
    sf: "#F28C28", sb: "#FFF1E3",
    org: "Northern Relief Trust",
    detail: "Payouts routed to a bank account added in the last 48 hours",
  },
  {
    id: 4,
    title: "Campaign target changed after launch",
    sev: "Medium",
    sf: "#146C94", sb: "#E7F1F6",
    org: "Sewa Lanka Foundation",
    detail: "Target increased from Rs 1.5M to Rs 3M after 60% funding achieved",
  },
  {
    id: 5,
    title: "High refund rate on in-kind donations",
    sev: "Medium",
    sf: "#146C94", sb: "#E7F1F6",
    org: "Rebuild Lanka",
    detail: "8 of 12 food donation pickups marked as 'failed' in the last week",
  },
];

export default function FraudAlerts() {
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);

  const dismiss = (id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    toast.success("Alert dismissed");
  };

  const investigate = (id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    toast.success("Case opened for investigation");
  };

  return (
    <PortalLayout title="Fraud alerts" subtitle="Rule-based anomaly detection across campaigns and organisations.">
      {/* Summary strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 22 }}>
        {[
          { label: "Critical",   count: alerts.filter((a) => a.sev === "Critical").length,  sf: "#C62828", sb: "#FBE9E9" },
          { label: "High",       count: alerts.filter((a) => a.sev === "High").length,       sf: "#F28C28", sb: "#FFF1E3" },
          { label: "Medium",     count: alerts.filter((a) => a.sev === "Medium").length,     sf: "#146C94", sb: "#E7F1F6" },
        ].map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 14, padding: 16, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, background: s.sb, display: "grid", placeItems: "center" }}>
              <span className="ms" style={{ fontSize: 22, color: s.sf }}>gpp_maybe</span>
            </div>
            <div>
              <div style={{ fontFamily: "'Newsreader',serif", fontSize: 22, fontWeight: 600 }}>{s.count}</div>
              <div style={{ fontSize: 12.5, color: "#6B7785" }}>{s.label} alerts</div>
            </div>
          </div>
        ))}
      </div>

      {alerts.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 48, textAlign: "center", color: "#6B7785" }}>
          <span className="ms" style={{ fontSize: 40, display: "block", marginBottom: 12 }}>shield</span>
          <div style={{ fontSize: 15, fontWeight: 600 }}>No active alerts</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {alerts.map((f) => (
            <div key={f.id} style={{ background: "#fff", border: "1px solid #D8E0E7", borderLeft: `4px solid ${f.sf}`, borderRadius: 14, padding: 20, display: "grid", gridTemplateColumns: "1fr auto", gap: 18, alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 46, height: 46, borderRadius: 12, background: f.sb, display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <span className="ms" style={{ fontSize: 24, color: f.sf }}>gpp_maybe</span>
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                    <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>{f.title}</h3>
                    <span style={{ fontSize: 11, fontWeight: 600, color: f.sf, background: f.sb, padding: "3px 9px", borderRadius: 999 }}>{f.sev}</span>
                  </div>
                  <div style={{ fontSize: 13.5, color: "#526273" }}>{f.org} · {f.detail}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 9 }}>
                <button onClick={() => dismiss(f.id)}
                  style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 9, padding: "9px 14px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#526273" }}>
                  Dismiss
                </button>
                <button onClick={() => investigate(f.id)}
                  style={{ border: "none", background: "#F28C28", color: "#fff", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>
                  Investigate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}
