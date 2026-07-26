import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchMyTasks } from "../../services/taskService.js";

const TASK_STATUS_STYLE = {
  Upcoming:    { sf: "#9a7423", sb: "#f4ecd6" },
  Confirmed:   { sf: "#2f5a6b", sb: "#e2eef2" },
  "Checked in": { sf: "#2f6b41", sb: "#e3f0e6" },
  Completed:   { sf: "#2f6b41", sb: "#e3f0e6" },
  Urgent:      { sf: "#a8482a", sb: "#f7e7df" },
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
  const upcomingTasks = (tasks || []).filter((t) => t.status !== "Completed").slice(0, 5);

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
          style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 11, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="ms" style={{ fontSize: 19 }}>checklist</span>View tasks
        </button>
      }
    >
      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginBottom: 24 }}>
        {stats.map((s) => (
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
        {loading && <div style={{ padding: 24, textAlign: "center", color: "#8a948b" }}>Loading tasks…</div>}
        {!loading && upcomingTasks.length === 0 && (
          <div style={{ padding: 24, textAlign: "center", color: "#8a948b" }}>No upcoming tasks. Check back once an organisation assigns you one.</div>
        )}
        {!loading && upcomingTasks.map((t) => {
          const st = TASK_STATUS_STYLE[t.status] || TASK_STATUS_STYLE.Upcoming;
          return (
            <div key={t._id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 0", borderTop: "1px solid #eef1ec" }}>
              <div style={{ width: 42, height: 42, borderRadius: 11, background: "#eef1ec", display: "grid", placeItems: "center", flexShrink: 0 }}>
                <span className="ms" style={{ fontSize: 21, color: "#618764" }}>task_alt</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14.5 }}>{t.title}</div>
                <div style={{ fontSize: 12.5, color: "#8a948b" }}>{t.location || "—"} · {t.scheduledTime || "TBC"}</div>
              </div>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: st.sf, background: st.sb, padding: "4px 10px", borderRadius: 999, whiteSpace: "nowrap" }}>{t.status}</span>
            </div>
          );
        })}
      </div>
    </PortalLayout>
  );
}
