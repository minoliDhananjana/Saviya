import { useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchMyTasks, checkInTask } from "../../services/taskService.js";

const STATUS_STYLE = {
  Upcoming:     { sf: "#9a7423", sb: "#f4ecd6" },
  Confirmed:    { sf: "#2f5a6b", sb: "#e2eef2" },
  "Checked in": { sf: "#2f6b41", sb: "#e3f0e6" },
  Completed:    { sf: "#2f6b41", sb: "#e3f0e6" },
  Urgent:       { sf: "#a8482a", sb: "#f7e7df" },
};

export default function VolSchedule() {
  const [reminders, setReminders] = useState(true);
  const { data: tasks, loading, error, refetch } = useFetch(fetchMyTasks);

  const upcoming = (tasks || []).filter((t) => t.status !== "Completed");
  const urgentCount = upcoming.filter((t) => t.status === "Urgent").length;
  const locationsCount = new Set(upcoming.map((t) => t.location).filter(Boolean)).size;
  const hoursLogged = (tasks || []).reduce((s, t) => s + (t.hoursLogged || 0), 0);

  const weekStats = [
    { value: String(upcoming.length),   label: "Upcoming shifts" },
    { value: `${hoursLogged}h`,         label: "Hours logged (all time)" },
    { value: String(locationsCount),    label: "Locations" },
    { value: String(urgentCount),       label: "Urgent callouts", urgent: urgentCount > 0 },
  ];

  const handleCheckIn = async (id) => {
    try {
      await checkInTask(id);
      toast.success("Checked in — good luck!");
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not check in");
    }
  };

  return (
    <PortalLayout title="Schedule" subtitle="Your upcoming relief shifts. Reminders are sent before each one.">
      {/* Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 18 }}>
        {weekStats.map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 14, padding: 16 }}>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 23, fontWeight: 600, lineHeight: 1, color: s.urgent ? "#a8482a" : "#212a24" }}>{s.value}</div>
            <div style={{ fontSize: 12.5, color: "#7c857d", marginTop: 5 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Upcoming shifts list */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22, marginBottom: 18 }}>
        <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 6px" }}>Upcoming shifts</h3>
        {loading && <div style={{ padding: 24, textAlign: "center", color: "#8a948b" }}>Loading…</div>}
        {error   && <div style={{ padding: 16, color: "#a8482a" }}>{error}</div>}
        {!loading && !error && upcoming.length === 0 && (
          <div style={{ padding: 24, textAlign: "center", color: "#8a948b" }}>No upcoming shifts.</div>
        )}
        {!loading && !error && upcoming.map((t) => {
          const st = STATUS_STYLE[t.status] || STATUS_STYLE.Upcoming;
          return (
            <div key={t._id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 0", borderTop: "1px solid #eef1ec" }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: "#eef1ec", display: "grid", placeItems: "center", flexShrink: 0 }}>
                <span className="ms" style={{ fontSize: 20, color: "#618764" }}>task_alt</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{t.title}</div>
                <div style={{ fontSize: 12.5, color: "#8a948b" }}>{t.location || "—"} · {t.scheduledTime || "TBC"}</div>
              </div>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: st.sf, background: st.sb, padding: "4px 10px", borderRadius: 999, whiteSpace: "nowrap" }}>{t.status}</span>
              <button
                onClick={() => !t.checkedIn && handleCheckIn(t._id)}
                disabled={t.checkedIn}
                style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "8px 13px", font: "600 12.5px 'Hanken Grotesk'", cursor: t.checkedIn ? "default" : "pointer", color: t.checkedIn ? "#9aa39b" : "#27302a", whiteSpace: "nowrap" }}>
                {t.checkedIn ? "Checked in" : "Check in"}
              </button>
            </div>
          );
        })}
      </div>

      {/* Reminder block */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20, display: "flex", alignItems: "center", gap: 14 }}>
        <span className="ms" style={{ fontSize: 24, color: "#618764" }}>notifications_active</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14.5 }}>Reminder notifications are {reminders ? "on" : "off"}</div>
          <div style={{ fontSize: 13, color: "#8a948b" }}>You'll get a reminder 2 hours before each shift and instant alerts for emergency callouts.</div>
        </div>
        <button
          role="switch"
          aria-checked={reminders}
          aria-label="Toggle reminder notifications"
          onClick={() => setReminders((r) => !r)}
          style={{ width: 42, height: 24, borderRadius: 999, background: reminders ? "#618764" : "#d7ded7", border: "none", position: "relative", cursor: "pointer", flexShrink: 0, transition: "background .15s" }}>
          <div style={{ position: "absolute", top: 2, left: reminders ? 20 : 2, width: 20, height: 20, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.3)", transition: "left .15s" }} />
        </button>
      </div>
    </PortalLayout>
  );
}
