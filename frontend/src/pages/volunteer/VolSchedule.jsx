import { useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchMyTasks, checkInTask } from "../../services/taskService.js";
import { updateProfile } from "../../services/authService.js";
import { useAuth } from "../../context/AuthContext.jsx";

const STATUS_STYLE = {
  Upcoming:     { sf: "#F28C28", sb: "#FFF1E3" },
  Confirmed:    { sf: "#146C94", sb: "#E7F1F6" },
  "Checked in": { sf: "#2E7D5B", sb: "#E8F3EE" },
  Completed:    { sf: "#2E7D5B", sb: "#E8F3EE" },
  Urgent:       { sf: "#C62828", sb: "#FBE9E9" },
};

export default function VolSchedule() {
  const { user, updateUser } = useAuth();
  const [reminders, setReminders] = useState(user?.volunteerTaskReminders !== false);
  const { data: tasks, loading, error, refetch } = useFetch(fetchMyTasks);

  const upcoming = (tasks || []).filter((t) => !["Completed", "Declined", "Pending acceptance"].includes(t.status));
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

  const toggleReminders = async () => {
    const next = !reminders;
    try {
      const saved = await updateProfile({ volunteerTaskReminders: next });
      setReminders(next);
      updateUser(saved);
      toast.success(next ? "Task email reminders enabled" : "Task email reminders disabled");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save reminder preference");
    }
  };

  return (
    <PortalLayout title="Schedule" subtitle="Your upcoming relief shifts. Reminders are sent before each one.">
      {/* Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 18 }}>
        {weekStats.map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 14, padding: 16 }}>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 23, fontWeight: 600, lineHeight: 1, color: s.urgent ? "#C62828" : "#0A2947" }}>{s.value}</div>
            <div style={{ fontSize: 12.5, color: "#6B7785", marginTop: 5 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Upcoming shifts list */}
      <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22, marginBottom: 18 }}>
        <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 6px" }}>Upcoming shifts</h3>
        {loading && <div style={{ padding: 24, textAlign: "center", color: "#6B7785" }}>Loading…</div>}
        {error   && <div style={{ padding: 16, color: "#C62828" }}>{error}</div>}
        {!loading && !error && upcoming.length === 0 && (
          <div style={{ padding: 24, textAlign: "center", color: "#6B7785" }}>No upcoming shifts.</div>
        )}
        {!loading && !error && upcoming.map((t) => {
          const st = STATUS_STYLE[t.status] || STATUS_STYLE.Upcoming;
          return (
            <div key={t._id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 0", borderTop: "1px solid #F4F7F9" }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: "#F4F7F9", display: "grid", placeItems: "center", flexShrink: 0 }}>
                <span className="ms" style={{ fontSize: 20, color: "#146C94" }}>task_alt</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{t.title}</div>
                <div style={{ fontSize: 12.5, color: "#6B7785" }}>{t.location || "—"} · {t.scheduledTime ? new Date(t.scheduledTime).toLocaleString("en-LK") : "TBC"}</div>
              </div>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: st.sf, background: st.sb, padding: "4px 10px", borderRadius: 999, whiteSpace: "nowrap" }}>{t.status}</span>
              <button
                onClick={() => !t.checkedIn && handleCheckIn(t._id)}
                disabled={t.checkedIn}
                style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 9, padding: "8px 13px", font: "600 12.5px 'Hanken Grotesk'", cursor: t.checkedIn ? "default" : "pointer", color: t.checkedIn ? "#6B7785" : "#1F2937", whiteSpace: "nowrap" }}>
                {t.checkedIn ? "Checked in" : "Check in"}
              </button>
            </div>
          );
        })}
      </div>

      {/* Reminder block */}
      <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 20, display: "flex", alignItems: "center", gap: 14 }}>
        <span className="ms" style={{ fontSize: 24, color: "#146C94" }}>notifications_active</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14.5 }}>Reminder notifications are {reminders ? "on" : "off"}</div>
          <div style={{ fontSize: 13, color: "#6B7785" }}>When enabled, Saviya emails you within two hours before an accepted scheduled task.</div>
        </div>
        <button
          role="switch"
          aria-checked={reminders}
          aria-label="Toggle reminder notifications"
          onClick={toggleReminders}
          style={{ width: 42, height: 24, borderRadius: 999, background: reminders ? "#146C94" : "#D8E0E7", border: "none", position: "relative", cursor: "pointer", flexShrink: 0, transition: "background .15s" }}>
          <div style={{ position: "absolute", top: 2, left: reminders ? 20 : 2, width: 20, height: 20, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.3)", transition: "left .15s" }} />
        </button>
      </div>
    </PortalLayout>
  );
}
