import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchFraudAlerts } from "../../services/adminService.js";

const STYLE = {
  Critical: { color: "#C62828", background: "#FBE9E9" },
  High: { color: "#F28C28", background: "#FFF1E3" },
  Medium: { color: "#146C94", background: "#E7F1F6" },
};

export default function FraudAlerts() {
  const { data, loading, error, refetch } = useFetch(fetchFraudAlerts);
  const alerts = Array.isArray(data) ? data : [];

  return (
    <PortalLayout
      title="Fraud alerts"
      subtitle="Live rule-based checks over campaigns and donations stored in MongoDB."
      actions={<button onClick={refetch} style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 10, padding: "9px 15px", cursor: "pointer", fontWeight: 600 }}>Refresh</button>}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 22 }}>
        {Object.entries(STYLE).map(([label, style]) => (
          <div key={label} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 14, padding: 16, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, background: style.background, display: "grid", placeItems: "center" }}>
              <span className="ms" style={{ fontSize: 22, color: style.color }}>gpp_maybe</span>
            </div>
            <div>
              <div style={{ fontFamily: "'Newsreader',serif", fontSize: 22, fontWeight: 600 }}>{alerts.filter((alert) => alert.severity === label).length}</div>
              <div style={{ fontSize: 12.5, color: "#6B7785" }}>{label} alerts</div>
            </div>
          </div>
        ))}
      </div>

      {loading && <div style={{ padding: 48, textAlign: "center", color: "#6B7785" }}>Checking stored activity…</div>}
      {error && <div style={{ padding: 18, borderRadius: 12, background: "#FBE9E9", color: "#C62828" }}>{error}</div>}
      {!loading && !error && alerts.length === 0 && (
        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 48, textAlign: "center", color: "#6B7785" }}>
          <span className="ms" style={{ fontSize: 40, display: "block", marginBottom: 12 }}>verified_user</span>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#1F2937" }}>No suspicious activity detected</div>
          <p style={{ fontSize: 13, margin: "8px 0 0" }}>No current database records match the configured monitoring rules.</p>
        </div>
      )}
      {!loading && !error && alerts.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {alerts.map((alert) => {
            const style = STYLE[alert.severity] || STYLE.Medium;
            return (
              <div key={alert.id} style={{ background: "#fff", border: "1px solid #D8E0E7", borderLeft: `4px solid ${style.color}`, borderRadius: 14, padding: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, margin: 0 }}>{alert.title}</h3>
                  <span style={{ fontSize: 11, fontWeight: 600, color: style.color, background: style.background, padding: "3px 9px", borderRadius: 999 }}>{alert.severity}</span>
                </div>
                <div style={{ fontSize: 13.5, color: "#526273", lineHeight: 1.5 }}><strong>{alert.organisation}</strong> · {alert.detail}</div>
                {alert.detectedAt && <div style={{ fontSize: 11.5, color: "#6B7785", marginTop: 8 }}>Detected from records dated {new Date(alert.detectedAt).toLocaleString("en-LK")}</div>}
              </div>
            );
          })}
        </div>
      )}
    </PortalLayout>
  );
}
