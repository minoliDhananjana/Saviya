import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchMyTasks, checkInTask, completeTask } from "../../services/taskService.js";

const STATUS_STYLE = {
  Upcoming:     { sf: "#F28C28", sb: "#FFF1E3" },
  Confirmed:    { sf: "#146C94", sb: "#E7F1F6" },
  "Checked in": { sf: "#2E7D5B", sb: "#E8F3EE" },
  Completed:    { sf: "#2E7D5B", sb: "#E8F3EE" },
  Urgent:       { sf: "#C62828", sb: "#FBE9E9" },
};

export default function VolTasks() {
  const { data: tasks, loading, error, refetch } = useFetch(fetchMyTasks);

  const handleCheckIn = async (id) => {
    try {
      await checkInTask(id);
      toast.success("Checked in — good luck!");
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not check in");
    }
  };

  const handleLogHours = async (id) => {
    const hours = window.prompt("How many hours did you work on this task?", "4");
    if (hours === null) return;
    const hoursLogged = Number(hours);
    if (!(hoursLogged > 0)) { toast.error("Enter a valid number of hours"); return; }
    try {
      await completeTask(id, hoursLogged);
      toast.success("Hours logged — thank you!");
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not log hours");
    }
  };

  return (
    <PortalLayout title="My tasks" subtitle="Check in when you start, log hours when you finish.">
      {loading && <div style={{ padding: 48, textAlign: "center", color: "#6B7785" }}>Loading tasks…</div>}
      {error   && <div style={{ padding: 16, color: "#C62828" }}>{error}</div>}

      {!loading && !error && (tasks || []).length === 0 && (
        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 48, textAlign: "center", color: "#6B7785" }}>
          No tasks assigned yet. Organisations will assign you tasks based on your skills and availability.
        </div>
      )}

      {!loading && !error && (tasks || []).length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {tasks.map((t) => {
            const st = STATUS_STYLE[t.status] || STATUS_STYLE.Upcoming;
            const checkedIn = t.checkedIn;
            const logged = t.status === "Completed";
            return (
              <div key={t._id} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 20, display: "grid", gridTemplateColumns: "1fr auto", gap: 18, alignItems: "center" }}>
                {/* Left: task info */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    {t.skill && <span style={{ fontSize: 11, fontWeight: 600, color: "#5B825E", background: "#E7F1F6", padding: "3px 9px", borderRadius: 999 }}>{t.skill}</span>}
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: st.sf, background: st.sb, padding: "3px 9px", borderRadius: 999 }}>{t.status}</span>
                  </div>
                  <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 19, fontWeight: 600, margin: "0 0 5px" }}>{t.title}</h3>
                  <div style={{ display: "flex", gap: 16, fontSize: 13, color: "#526273", marginBottom: 7, flexWrap: "wrap" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <span className="ms" style={{ fontSize: 16 }}>location_on</span>{t.location || "—"}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <span className="ms" style={{ fontSize: 16 }}>schedule</span>{t.scheduledTime || "TBC"}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <span className="ms" style={{ fontSize: 16 }}>corporate_fare</span>{t.organisation?.orgName || "—"}
                    </span>
                  </div>
                  {t.notes && <p style={{ fontSize: 13.5, color: "#526273", margin: 0, lineHeight: 1.55 }}>{t.notes}</p>}
                </div>

                {/* Right: action buttons */}
                <div style={{ display: "flex", flexDirection: "column", gap: 9, width: 150 }}>
                  <button
                    onClick={() => !checkedIn && handleCheckIn(t._id)}
                    disabled={checkedIn}
                    style={{ border: "none", background: checkedIn ? "#a8c4aa" : "#146C94", color: "#fff", borderRadius: 10, padding: 11, font: "600 13.5px 'Hanken Grotesk'", cursor: checkedIn ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
                    <span className="ms" style={{ fontSize: 17 }}>{checkedIn ? "check" : "login"}</span>
                    {checkedIn ? "Checked in" : "Check in"}
                  </button>
                  <button
                    onClick={() => !logged && handleLogHours(t._id)}
                    disabled={logged}
                    style={{ border: "1px solid #D8E0E7", background: "#fff", color: logged ? "#6B7785" : "#1F2937", borderRadius: 10, padding: 11, font: "600 13.5px 'Hanken Grotesk'", cursor: logged ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
                    <span className="ms" style={{ fontSize: 17 }}>task_alt</span>
                    {logged ? "Hours logged" : "Log hours"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PortalLayout>
  );
}
