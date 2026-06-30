import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";

const VOL_STATS = [
  { value: "28", label: "Active volunteers" },
  { value: "174h", label: "Hours this week" },
  { value: "12", label: "Checked in now" },
];

const VOLUNTEERS = [
  { id: 1, name: "Tharindu Silva",  initial: "T", skills: "Medical, Translation", loc: "Colombo",   status: "On duty",    sf: "#2f6b41", sb: "#e3f0e6", hours: 42 },
  { id: 2, name: "Priya Fernando",  initial: "P", skills: "Logistics, Driver",    loc: "Gampaha",   status: "Available",  sf: "#2f5a6b", sb: "#e2eef2", hours: 28 },
  { id: 3, name: "Kasun Bandara",   initial: "K", skills: "Coordination",         loc: "Kandy",     status: "On duty",    sf: "#2f6b41", sb: "#e3f0e6", hours: 35 },
  { id: 4, name: "Dilani Perera",   initial: "D", skills: "Medical, First Aid",   loc: "Ratnapura", status: "Available",  sf: "#2f5a6b", sb: "#e2eef2", hours: 19 },
  { id: 5, name: "Chamara Jayasinghe", initial: "C", skills: "Driver, Logistics", loc: "Galle",     status: "Off duty",   sf: "#5b665d", sb: "#eef1ec", hours: 12 },
  { id: 6, name: "Nirosha Kumarasinghe", initial: "N", skills: "Coordination, Translation", loc: "Jaffna", status: "Available", sf: "#2f5a6b", sb: "#e2eef2", hours: 22 },
];

export default function OrgVolunteers() {
  return (
    <PortalLayout
      title="Volunteers"
      subtitle="Assign tasks, track check-ins and manage schedules."
      actions={
        <button onClick={() => toast.success("Volunteer assignment coming soon")}
          style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 11, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="ms" style={{ fontSize: 19 }}>person_add</span>Assign volunteer
        </button>
      }
    >
      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 18 }}>
        {VOL_STATS.map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 18 }}>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 24, fontWeight: 600 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#7c857d" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1.4fr 1fr 1fr 0.8fr auto", gap: 14, padding: "14px 22px", background: "#f6f7f4", borderBottom: "1px solid #e6e9e4", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em", color: "#8a948b" }}>
          <div>Volunteer</div><div>Skills</div><div>Location</div><div>Status</div><div>Hours</div><div />
        </div>
        {VOLUNTEERS.map((v) => (
          <div key={v.id} style={{ display: "grid", gridTemplateColumns: "1.4fr 1.4fr 1fr 1fr 0.8fr auto", gap: 14, padding: "14px 22px", borderBottom: "1px solid #eef1ec", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#e6efe6", color: "#2f4a33", display: "grid", placeItems: "center", fontWeight: 600, fontSize: 13, flexShrink: 0 }}>{v.initial}</div>
              <span style={{ fontWeight: 600, fontSize: 13.5 }}>{v.name}</span>
            </div>
            <div style={{ fontSize: 13, color: "#5b665d" }}>{v.skills}</div>
            <div style={{ fontSize: 13, color: "#5b665d" }}>{v.loc}</div>
            <div>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: v.sf, background: v.sb, padding: "4px 10px", borderRadius: 999 }}>{v.status}</span>
            </div>
            <div style={{ fontWeight: 600, fontSize: 13.5 }}>{v.hours}h</div>
            <button onClick={() => toast.success(`Assign task to ${v.name}`)}
              style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "7px 13px", font: "600 12.5px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", whiteSpace: "nowrap" }}>
              Assign
            </button>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
