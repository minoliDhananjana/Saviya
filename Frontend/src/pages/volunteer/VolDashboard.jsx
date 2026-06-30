import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import PortalLayout from "../../components/layout/PortalLayout.jsx";

const VOL_STATS = [
  { icon: "task_alt",      value: "14",  label: "Tasks completed",  sub: "All time" },
  { icon: "schedule",      value: "42h", label: "Hours logged",     sub: "This season" },
  { icon: "location_on",   value: "3",   label: "Districts served", sub: "Active zones" },
  { icon: "campaign",      value: "2",   label: "Campaigns joined", sub: "Currently active" },
];

const TASKS = [
  { id: 1, taskIcon: "restaurant",   title: "Food distribution — 400 families",   loc: "Gampaha",   time: "Today · 14:00",          status: "Upcoming",  sf: "#9a7423",  sb: "#f4ecd6" },
  { id: 2, taskIcon: "medical_services", title: "Emergency medical camp",          loc: "Ratnapura", time: "Tomorrow · 09:00",       status: "Confirmed", sf: "#2f5a6b",  sb: "#e2eef2" },
  { id: 3, taskIcon: "water_drop",   title: "Drinking water distribution",        loc: "Colombo",   time: "3 Jul · 10:00",          status: "Confirmed", sf: "#2f5a6b",  sb: "#e2eef2" },
];

export default function VolDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const firstName = (user?.name || "Volunteer").split(" ")[0];

  return (
    <PortalLayout
      title={`Hi, ${firstName}!`}
      subtitle="You have 3 upcoming tasks. Next: food distribution today at 14:00."
      actions={
        <button onClick={() => navigate("/app/vol/tasks")}
          style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 11, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="ms" style={{ fontSize: 19 }}>checklist</span>View tasks
        </button>
      }
    >
      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginBottom: 24 }}>
        {VOL_STATS.map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20 }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, background: "#e6efe6", display: "grid", placeItems: "center", marginBottom: 14 }}>
              <span className="ms" style={{ fontSize: 22, color: "#3c5a40" }}>{s.icon}</span>
            </div>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 25, fontWeight: 600, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#46514a", fontWeight: 600, marginTop: 6 }}>{s.label}</div>
            <div style={{ fontSize: 12, color: "#8a948b", marginTop: 2 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Today & upcoming */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: 0 }}>Today & upcoming</h3>
          <button onClick={() => navigate("/app/vol/schedule")} style={{ background: "none", border: "none", fontSize: 13, color: "#618764", fontWeight: 600, cursor: "pointer" }}>Full schedule</button>
        </div>
        {TASKS.map((t) => (
          <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 0", borderTop: "1px solid #eef1ec" }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, background: "#eef1ec", display: "grid", placeItems: "center", flexShrink: 0 }}>
              <span className="ms" style={{ fontSize: 21, color: "#618764" }}>{t.taskIcon}</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14.5 }}>{t.title}</div>
              <div style={{ fontSize: 12.5, color: "#8a948b" }}>{t.loc} · {t.time}</div>
            </div>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: t.sf, background: t.sb, padding: "4px 10px", borderRadius: 999, whiteSpace: "nowrap" }}>{t.status}</span>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
