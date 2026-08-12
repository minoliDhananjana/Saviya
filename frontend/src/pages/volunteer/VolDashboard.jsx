import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchMyTasks } from "../../services/taskService.js";

const TASK_STATUS_STYLE = {
  Upcoming:    { sf: "#F28C28", sb: "#FFF1E3" },
  Confirmed:   { sf: "#146C94", sb: "#E7F1F6" },
  "Checked in": { sf: "#2E7D5B", sb: "#E8F3EE" },
  Completed:   { sf: "#2E7D5B", sb: "#E8F3EE" },
  Urgent:      { sf: "#C62828", sb: "#FBE9E9" },
};

export default function VolDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const firstName = (user?.name || "Volunteer").split(" ")[0];

  const { data: tasks, loading } = useFetch(fetchMyTasks);

  const completedTasks = (tasks || []).filter((t) => t.status === "Completed");
  const hoursLogged = completedTasks.reduce((s, t) => s + (t.hoursLogged || 0), 0);
  const districtsServed = new Set((tasks || []).map((t) => t.campaign?.district || t.location).filter(Boolean)).size;
  const campaignsJoined = new Set((tasks || []).map((t) => t.campaign?._id).filter(Boolean)).size;
  const upcomingTasks = (tasks || []).filter((t) => !["Completed", "Declined"].includes(t.status)).slice(0, 5);

  const stats = [
    { icon: "task_alt",    value: String(completedTasks.length), label: "Tasks completed",  sub: "All time" },
    { icon: "schedule",    value: `${hoursLogged}h`,              label: "Hours logged",     sub: "All time" },
    { icon: "location_on", value: String(districtsServed),        label: "Districts served", sub: "Active zones" },
    { icon: "campaign",    value: String(campaignsJoined),        label: "Campaigns joined", sub: "Currently active" },
  ];

  return (
    <PortalLayout
      title={`Hi, ${firstName}!`}
      subtitle={upcomingTasks.length > 0 ? `You have ${upcomingTasks.length} upcoming task${upcomingTasks.length === 1 ? "" : "s"}.` : "No upcoming tasks right now."}
      actions={
        <button onClick={() => navigate("/app/vol/tasks")}
          style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 11, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="ms" style={{ fontSize: 19 }}>checklist</span>View tasks
        </button>
      }
    >
      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginBottom: 24 }}>
        {stats.map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 20 }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, background: "#E7F1F6", display: "grid", placeItems: "center", marginBottom: 14 }}>
              <span className="ms" style={{ fontSize: 22, color: "#5B825E" }}>{s.icon}</span>
            </div>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 25, fontWeight: 600, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#1F2937", fontWeight: 600, marginTop: 6 }}>{s.label}</div>
            <div style={{ fontSize: 12, color: "#6B7785", marginTop: 2 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Today & upcoming */}
      <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: 0 }}>Today & upcoming</h3>
          <button onClick={() => navigate("/app/vol/schedule")} style={{ background: "none", border: "none", fontSize: 13, color: "#146C94", fontWeight: 600, cursor: "pointer" }}>Full schedule</button>
        </div>
        {loading && <div style={{ padding: 24, textAlign: "center", color: "#6B7785" }}>Loading tasks…</div>}
        {!loading && upcomingTasks.length === 0 && (
          <div style={{ padding: 24, textAlign: "center", color: "#6B7785" }}>No upcoming tasks. Check back once an organisation assigns you one.</div>
        )}
        {!loading && upcomingTasks.map((t) => {
          const st = TASK_STATUS_STYLE[t.status] || TASK_STATUS_STYLE.Upcoming;
          return (
            <div key={t._id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 0", borderTop: "1px solid #F4F7F9" }}>
              <div style={{ width: 42, height: 42, borderRadius: 11, background: "#F4F7F9", display: "grid", placeItems: "center", flexShrink: 0 }}>
                <span className="ms" style={{ fontSize: 21, color: "#146C94" }}>task_alt</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14.5 }}>{t.title}</div>
                <div style={{ fontSize: 12.5, color: "#6B7785" }}>{t.location || "—"} · {t.scheduledTime ? new Date(t.scheduledTime).toLocaleString("en-LK") : "TBC"}</div>
              </div>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: st.sf, background: st.sb, padding: "4px 10px", borderRadius: 999, whiteSpace: "nowrap" }}>{t.status}</span>
            </div>
          );
        })}
      </div>
    </PortalLayout>
  );
}
