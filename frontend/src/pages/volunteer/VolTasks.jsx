import { useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchMyTasks, checkInTask, completeTask, respondToTask } from "../../services/taskService.js";

const STATUS_STYLE = {
  "Pending acceptance": { sf: "#F28C28", sb: "#FFF1E3" }, Upcoming: { sf: "#F28C28", sb: "#FFF1E3" },
  Confirmed: { sf: "#146C94", sb: "#E7F1F6" }, "Checked in": { sf: "#2E7D5B", sb: "#E8F3EE" },
  Completed: { sf: "#2E7D5B", sb: "#E8F3EE" }, Urgent: { sf: "#C62828", sb: "#FBE9E9" }, Declined: { sf: "#6B7785", sb: "#F4F7F9" },
};

const formatTime = (value) => value ? new Date(value).toLocaleString("en-LK") : "TBC";

export default function VolTasks() {
  const { data: tasks, loading, error, refetch } = useFetch(fetchMyTasks);
  const [loggingTask, setLoggingTask] = useState(null);
  const [hours, setHours] = useState("4");
  const [saving, setSaving] = useState(false);

  const act = async (operation, success) => {
    try { await operation(); toast.success(success); await refetch(); }
    catch (err) { toast.error(err.response?.data?.message || "Could not update task"); }
  };

  const logHours = async (event) => {
    event.preventDefault();
    const value = Number(hours);
    if (!Number.isFinite(value) || value <= 0 || value > 24) return toast.error("Hours must be between 0 and 24");
    setSaving(true);
    try {
      await completeTask(loggingTask._id, value);
      toast.success("Hours logged — thank you!");
      setLoggingTask(null);
      await refetch();
    } catch (err) { toast.error(err.response?.data?.message || "Could not log hours"); }
    finally { setSaving(false); }
  };

  return (
    <PortalLayout title="My tasks" subtitle="Accept assignments, check in when you start, and log hours when you finish.">
      {loading && <div style={{ padding: 48, textAlign: "center", color: "#6B7785" }}>Loading tasks…</div>}
      {error && <div style={{ padding: 16, color: "#C62828" }}>{error}</div>}
      {!loading && !error && (tasks || []).length === 0 && <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 48, textAlign: "center", color: "#6B7785" }}>No tasks assigned yet.</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {(tasks || []).map((task) => {
          const style = STATUS_STYLE[task.status] || STATUS_STYLE.Upcoming;
          const pending = task.status === "Pending acceptance";
          const inactive = task.status === "Completed" || task.status === "Declined";
          return (
            <div key={task._id} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 20, display: "grid", gridTemplateColumns: "1fr auto", gap: 18, alignItems: "center" }}>
              <div>
                <div style={{ display: "flex", gap: 9, marginBottom: 7 }}>{task.skill && <span style={{ fontSize: 11, fontWeight: 600, color: "#5B825E", background: "#E7F1F6", padding: "3px 9px", borderRadius: 999 }}>{task.skill}</span>}<span style={{ fontSize: 11, fontWeight: 600, color: style.sf, background: style.sb, padding: "3px 9px", borderRadius: 999 }}>{task.status}</span></div>
                <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 19, margin: "0 0 5px" }}>{task.title}</h3>
                <div style={{ fontSize: 13, color: "#526273" }}>{task.location || "—"} · {formatTime(task.scheduledTime)} · {task.organisation?.orgName || "—"}</div>
                {task.notes && <p style={{ fontSize: 13.5, color: "#526273", margin: "7px 0 0" }}>{task.notes}</p>}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 150 }}>
                {pending ? <><button onClick={() => act(() => respondToTask(task._id, "accept"), "Task accepted")} style={{ border: "none", background: "#2E7D5B", color: "#fff", borderRadius: 9, padding: 10, fontWeight: 600 }}>Accept</button><button onClick={() => act(() => respondToTask(task._id, "decline"), "Task declined")} style={{ border: "1px solid #D8E0E7", background: "#fff", color: "#C62828", borderRadius: 9, padding: 10, fontWeight: 600 }}>Decline</button></> : !inactive && <><button onClick={() => act(() => checkInTask(task._id), "Checked in — good luck!")} disabled={task.checkedIn} style={{ border: "none", background: task.checkedIn ? "#a8c4aa" : "#146C94", color: "#fff", borderRadius: 9, padding: 10, fontWeight: 600 }}>{task.checkedIn ? "Checked in" : "Check in"}</button><button onClick={() => { setLoggingTask(task); setHours("4"); }} disabled={!task.checkedIn} style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 9, padding: 10, fontWeight: 600, opacity: task.checkedIn ? 1 : .5 }}>Log hours</button></>}
              </div>
            </div>
          );
        })}
      </div>
      {loggingTask && <div onMouseDown={(event) => event.target === event.currentTarget && setLoggingTask(null)} style={{ position: "fixed", inset: 0, zIndex: 70, background: "rgba(10,41,71,.58)", display: "grid", placeItems: "center", padding: 20 }}><form onSubmit={logHours} style={{ width: "100%", maxWidth: 390, background: "#fff", borderRadius: 16, padding: 24 }}><h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 21, margin: "0 0 5px" }}>Complete task</h3><p style={{ color: "#526273", fontSize: 13 }}>{loggingTask.title}</p><label style={{ fontSize: 13, fontWeight: 600 }}>Hours worked<input autoFocus required type="number" min="0.25" max="24" step="0.25" value={hours} onChange={(e) => setHours(e.target.value)} style={{ width: "100%", boxSizing: "border-box", marginTop: 6, padding: 11, border: "1px solid #D8E0E7", borderRadius: 9 }} /></label><div style={{ display: "flex", justifyContent: "flex-end", gap: 9, marginTop: 18 }}><button type="button" onClick={() => setLoggingTask(null)} style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 9, padding: "9px 14px" }}>Cancel</button><button type="submit" disabled={saving} style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 9, padding: "9px 16px", fontWeight: 600 }}>{saving ? "Saving…" : "Complete task"}</button></div></form></div>}
    </PortalLayout>
  );
}
