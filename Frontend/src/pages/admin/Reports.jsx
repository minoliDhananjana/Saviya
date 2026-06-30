import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";

const REPORTS = [
  {
    icon: "summarize",
    title: "Monthly platform report",
    sub: "June 2026 · Donations, campaigns and volunteer activity",
    cta: "Download PDF",
  },
  {
    icon: "group",
    title: "Donor statistics",
    sub: "Retention, average donation, repeat rate, demographics",
    cta: "Download CSV",
  },
  {
    icon: "trending_up",
    title: "Campaign success rates",
    sub: "Per-campaign closure rates, time-to-target and fund usage",
    cta: "Download PDF",
  },
  {
    icon: "policy",
    title: "Transparency disclosure",
    sub: "Full audit trail — disbursements, fees, fund flow",
    cta: "Download PDF",
  },
  {
    icon: "diversity_3",
    title: "Volunteer impact report",
    sub: "Hours logged, tasks completed, districts covered",
    cta: "Download CSV",
  },
  {
    icon: "corporate_fare",
    title: "Organisation performance",
    sub: "Per-org donation intake, campaign outcomes and response times",
    cta: "Download PDF",
  },
];

const RECENT_EXPORTS = [
  { name: "May 2026 Platform Report",    format: "PDF", date: "1 Jun 2026",  size: "1.2 MB" },
  { name: "Q1 2026 Donor Statistics",    format: "CSV", date: "4 Apr 2026",  size: "320 KB" },
  { name: "Transparency Disclosure H1",  format: "PDF", date: "30 Jun 2026", size: "2.8 MB" },
];

export default function Reports() {
  return (
    <PortalLayout title="Reports & exports" subtitle="Monthly summaries, success rates, donor statistics and transparency disclosures.">
      {/* Report cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 22 }}>
        {REPORTS.map((r) => (
          <div key={r.title} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22, display: "flex", gap: 16, alignItems: "center" }}>
            <div style={{ width: 50, height: 50, borderRadius: 13, background: "#e6efe6", display: "grid", placeItems: "center", flexShrink: 0 }}>
              <span className="ms" style={{ fontSize: 26, color: "#3c5a40" }}>{r.icon}</span>
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: "0 0 3px" }}>{r.title}</h3>
              <div style={{ fontSize: 13, color: "#7c857d" }}>{r.sub}</div>
            </div>
            <button onClick={() => toast.success(`${r.cta}: ${r.title}`)}
              style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "9px 15px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 6 }}>
              <span className="ms" style={{ fontSize: 15 }}>download</span>{r.cta}
            </button>
          </div>
        ))}
      </div>

      {/* Recent exports */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
        <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 6px" }}>Recent exports</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto auto auto", gap: 14, padding: "12px 0", borderBottom: "1px solid #eef1ec", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em", color: "#8a948b" }}>
          <div>Report name</div><div>Format</div><div>Date</div><div>Size</div><div />
        </div>
        {RECENT_EXPORTS.map((e) => (
          <div key={e.name} style={{ display: "grid", gridTemplateColumns: "1fr auto auto auto auto", gap: 14, padding: "14px 0", borderBottom: "1px solid #eef1ec", alignItems: "center" }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{e.name}</div>
            <div>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: e.format === "PDF" ? "#a8482a" : "#2f5a6b", background: e.format === "PDF" ? "#f7e7df" : "#e2eef2", padding: "3px 9px", borderRadius: 999 }}>{e.format}</span>
            </div>
            <div style={{ fontSize: 13, color: "#5b665d" }}>{e.date}</div>
            <div style={{ fontSize: 13, color: "#5b665d" }}>{e.size}</div>
            <button onClick={() => toast.success(`Downloading ${e.name}…`)}
              style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "7px 13px", font: "600 12.5px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", display: "flex", alignItems: "center", gap: 6 }}>
              <span className="ms" style={{ fontSize: 15 }}>download</span>Re-download
            </button>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
