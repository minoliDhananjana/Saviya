import { useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";

const INITIAL_ORGS = [
  { id: 1, org: "Sewa Lanka Foundation",  reg: "NGO/2021/0328", loc: "Colombo",  docs: 3, date: "25 Jun 2026", risk: "Low",    rf: "#2f6b41", rb: "#e3f0e6" },
  { id: 2, org: "Hope Aid Sri Lanka",     reg: "NGO/2022/0415", loc: "Kandy",    docs: 2, date: "24 Jun 2026", risk: "Medium", rf: "#9a7423", rb: "#f4ecd6" },
  { id: 3, org: "Rebuild Lanka",          reg: "NGO/2020/0198", loc: "Galle",    docs: 4, date: "22 Jun 2026", risk: "Low",    rf: "#2f6b41", rb: "#e3f0e6" },
  { id: 4, org: "Northern Relief Trust",  reg: "NGO/2023/0512", loc: "Jaffna",   docs: 2, date: "20 Jun 2026", risk: "High",   rf: "#a8482a", rb: "#f7e7df" },
];

export default function VerifyOrgs() {
  const [orgs, setOrgs] = useState(INITIAL_ORGS);

  const approve = (id) => {
    setOrgs((prev) => prev.filter((o) => o.id !== id));
    toast.success("Organisation approved and notified");
  };

  const reject = (id) => {
    setOrgs((prev) => prev.filter((o) => o.id !== id));
    toast.error("Organisation rejected");
  };

  return (
    <PortalLayout title="Verify organisations" subtitle="Review documents and credentials before an organisation can post campaigns.">
      {orgs.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 48, textAlign: "center", color: "#8a948b" }}>
          <span className="ms" style={{ fontSize: 40, display: "block", marginBottom: 12 }}>check_circle</span>
          <div style={{ fontSize: 15, fontWeight: 600 }}>All organisations reviewed</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {orgs.map((o) => (
            <div key={o.id} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20, display: "grid", gridTemplateColumns: "1fr auto", gap: 18, alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: "#eef1ec", display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <span className="ms" style={{ fontSize: 24, color: "#618764" }}>corporate_fare</span>
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                    <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: 0 }}>{o.org}</h3>
                    <span style={{ fontSize: 11, fontWeight: 600, color: o.rf, background: o.rb, padding: "3px 9px", borderRadius: 999 }}>{o.risk} risk</span>
                  </div>
                  <div style={{ display: "flex", gap: 16, fontSize: 13, color: "#6b756d", flexWrap: "wrap" }}>
                    <span>Reg. {o.reg}</span>
                    <span>{o.loc}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <span className="ms" style={{ fontSize: 15 }}>description</span>{o.docs} documents
                    </span>
                    <span>Submitted {o.date}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 9 }}>
                <button onClick={() => toast.success("Opening document viewer…")}
                  style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "9px 14px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", display: "flex", alignItems: "center", gap: 6 }}>
                  <span className="ms" style={{ fontSize: 16 }}>visibility</span>Review docs
                </button>
                <button onClick={() => reject(o.id)}
                  style={{ border: "1px solid #e0c4b6", background: "#fff", borderRadius: 9, padding: "9px 14px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#a8482a" }}>
                  Reject
                </button>
                <button onClick={() => approve(o.id)}
                  style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>
                  Approve
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}
