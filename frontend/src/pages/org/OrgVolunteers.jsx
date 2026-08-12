import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchOrgCampaigns } from "../../services/campaignService.js";
import { createTask, fetchApprovedVolunteers, fetchOrgTasks } from "../../services/taskService.js";

const EMPTY_FORM = {
  title: "",
  skill: "",
  location: "",
  scheduledTime: "",
  campaignId: "",
  notes: "",
};
const EMPTY_TASKS = [];

const loadPageData = async () => {
  const [volunteers, tasks, campaigns] = await Promise.all([
    fetchApprovedVolunteers(),
    fetchOrgTasks(),
    fetchOrgCampaigns(),
  ]);
  return { volunteers, tasks, campaigns };
};

function Field({ label, children }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12.5, fontWeight: 600, color: "#526273" }}>
      {label}
      {children}
    </label>
  );
}

const inputStyle = {
  width: "100%",
  border: "1px solid #D8E0E7",
  borderRadius: 10,
  padding: "10px 12px",
  background: "#fff",
  color: "#1F2937",
  font: "400 14px 'Hanken Grotesk'",
  outline: "none",
  boxSizing: "border-box",
};

export default function OrgVolunteers() {
  const { data, loading, error, refetch } = useFetch(loadPageData);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const volunteers = data?.volunteers || [];
  const tasks = data?.tasks || EMPTY_TASKS;
  const campaigns = data?.campaigns || [];

  const taskSummary = useMemo(() => {
    const byVolunteer = new Map();
    for (const task of tasks) {
      const id = task.volunteer?._id || task.volunteer;
      if (!id) continue;
      const current = byVolunteer.get(id) || { hours: 0, active: 0, completed: 0 };
      current.hours += task.hoursLogged || 0;
      if (task.status === "Completed") current.completed += 1;
      else current.active += 1;
      byVolunteer.set(id, current);
    }
    return byVolunteer;
  }, [tasks]);

  const stats = [
    { value: String(volunteers.length), label: "Approved volunteers" },
    { value: String(tasks.filter((task) => task.status !== "Completed").length), label: "Active tasks" },
    { value: `${tasks.reduce((sum, task) => sum + (task.hoursLogged || 0), 0)}h`, label: "Hours logged" },
  ];

  const openAssignment = (volunteer) => {
    setSelected(volunteer);
    setForm({
      ...EMPTY_FORM,
      skill: volunteer.skills?.[0] || "",
      location: volunteer.district || "",
    });
  };

  const closeAssignment = () => {
    if (saving) return;
    setSelected(null);
    setForm(EMPTY_FORM);
  };

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submitAssignment = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      toast.error("Enter a task title");
      return;
    }

    setSaving(true);
    try {
      await createTask({
        ...form,
        scheduledTime: form.scheduledTime ? new Date(form.scheduledTime).toISOString() : undefined,
        volunteerId: selected._id,
        campaignId: form.campaignId || undefined,
      });
      toast.success(`Task assigned to ${selected.name}`);
      closeAssignment();
      await refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not assign task");
    } finally {
      setSaving(false);
      setSelected(null);
    }
  };

  return (
    <PortalLayout title="Volunteers" subtitle="Assign tasks to approved volunteers and track their progress.">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 18 }}>
        {stats.map((stat) => (
          <div key={stat.label} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 18 }}>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 24, fontWeight: 600 }}>{stat.value}</div>
            <div style={{ fontSize: 13, color: "#6B7785" }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {loading && <div style={{ padding: 48, textAlign: "center", color: "#6B7785" }}>Loading volunteers...</div>}
      {error && <div style={{ padding: 18, color: "#C62828", background: "#FBE9E9", borderRadius: 12 }}>{error}</div>}

      {!loading && !error && volunteers.length === 0 && (
        <div style={{ padding: 48, textAlign: "center", color: "#6B7785", background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16 }}>
          No approved volunteers are available yet.
        </div>
      )}

      {!loading && !error && volunteers.length > 0 && (
        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1.4fr 1fr 1fr .7fr auto", gap: 14, padding: "14px 22px", background: "#F4F7F9", borderBottom: "1px solid #D8E0E7", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em", color: "#6B7785" }}>
            <div>Volunteer</div><div>Skills</div><div>Location</div><div>Availability</div><div>Hours</div><div />
          </div>
          {volunteers.map((volunteer) => {
            const summary = taskSummary.get(volunteer._id) || { hours: 0, active: 0 };
            return (
              <div key={volunteer._id} style={{ display: "grid", gridTemplateColumns: "1.3fr 1.4fr 1fr 1fr .7fr auto", gap: 14, padding: "14px 22px", borderBottom: "1px solid #F4F7F9", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#E7F1F6", color: "#0A2947", display: "grid", placeItems: "center", fontWeight: 700, flexShrink: 0 }}>
                    {(volunteer.name || "V")[0].toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{volunteer.name}</div>
                    <div style={{ fontSize: 11.5, color: summary.active ? "#2E7D5B" : "#6B7785" }}>
                      {summary.active ? `${summary.active} active task${summary.active === 1 ? "" : "s"}` : "Available"}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: "#526273" }}>{volunteer.skills?.join(", ") || "Not specified"}</div>
                <div style={{ fontSize: 13, color: "#526273" }}>{volunteer.district || "Not specified"}</div>
                <div style={{ fontSize: 13, color: "#526273" }}>{volunteer.availability?.join(", ") || "Not specified"}</div>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{summary.hours}h</div>
                <button onClick={() => openAssignment(volunteer)} style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 9, padding: "8px 14px", font: "600 12.5px 'Hanken Grotesk'", cursor: "pointer", whiteSpace: "nowrap" }}>
                  Assign task
                </button>
              </div>
            );
          })}
        </div>
      )}

      {selected && (
        <div onMouseDown={(event) => event.target === event.currentTarget && closeAssignment()} style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(10,41,71,.58)", display: "grid", placeItems: "center", padding: 20 }}>
          <form onSubmit={submitAssignment} style={{ width: "100%", maxWidth: 560, background: "#fff", borderRadius: 18, padding: 24, boxShadow: "0 24px 60px rgba(10,41,71,.25)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 16, marginBottom: 20 }}>
              <div>
                <h2 style={{ margin: 0, fontFamily: "'Newsreader',serif", fontSize: 23 }}>Assign a task</h2>
                <div style={{ color: "#6B7785", fontSize: 13, marginTop: 4 }}>Volunteer: {selected.name}</div>
              </div>
              <button type="button" onClick={closeAssignment} aria-label="Close" style={{ border: "none", background: "#F4F7F9", width: 34, height: 34, borderRadius: "50%", cursor: "pointer" }}>
                <span className="ms">close</span>
              </button>
            </div>

            <div style={{ display: "grid", gap: 14 }}>
              <Field label="Task title *"><input value={form.title} onChange={update("title")} style={inputStyle} placeholder="e.g. Distribute emergency food packs" /></Field>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Required skill"><input value={form.skill} onChange={update("skill")} style={inputStyle} placeholder="e.g. Logistics" /></Field>
                <Field label="Location"><input value={form.location} onChange={update("location")} style={inputStyle} placeholder="Relief centre or district" /></Field>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Scheduled date and time"><input type="datetime-local" value={form.scheduledTime} onChange={update("scheduledTime")} style={inputStyle} /></Field>
                <Field label="Campaign">
                  <select value={form.campaignId} onChange={update("campaignId")} style={inputStyle}>
                    <option value="">No campaign</option>
                    {campaigns.map((campaign) => <option key={campaign._id} value={campaign._id}>{campaign.title}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Instructions"><textarea value={form.notes} onChange={update("notes")} rows={3} style={{ ...inputStyle, resize: "vertical" }} placeholder="Provide any instructions the volunteer needs" /></Field>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
              <button type="button" onClick={closeAssignment} disabled={saving} style={{ border: "1px solid #D8E0E7", background: "#fff", color: "#1F2937", borderRadius: 10, padding: "10px 17px", font: "600 13.5px 'Hanken Grotesk'", cursor: "pointer" }}>Cancel</button>
              <button type="submit" disabled={saving} style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 10, padding: "10px 18px", font: "600 13.5px 'Hanken Grotesk'", cursor: "pointer", opacity: saving ? .65 : 1 }}>
                {saving ? "Assigning..." : "Assign task"}
              </button>
            </div>
          </form>
        </div>
      )}
    </PortalLayout>
  );
}
