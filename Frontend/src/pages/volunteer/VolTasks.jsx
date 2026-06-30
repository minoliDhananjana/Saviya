import { useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";

const INITIAL_TASKS = [
  {
    id: 1,
    skill: "Food Relief",
    status: "Upcoming",      sf: "#9a7423",  sb: "#f4ecd6",
    taskIcon: "restaurant",
    title: "Food distribution — 400 families",
    loc: "Gampaha",
    time: "Today · 14:00 – 18:00",
    org: "Sarvodaya",
    note: "Distribute dry ration packs at Gampaha District Secretariat. Bring your volunteer ID and wear the yellow vest.",
    checkedIn: false,
    logged: false,
  },
  {
    id: 2,
    skill: "Medical",
    status: "Confirmed",     sf: "#2f5a6b",  sb: "#e2eef2",
    taskIcon: "medical_services",
    title: "Emergency medical camp",
    loc: "Ratnapura",
    time: "Tomorrow · 09:00 – 15:00",
    org: "Red Cross Sri Lanka",
    note: "Assist medical staff with triage and patient registration at the Ratnapura Base Camp. Basic first-aid skills required.",
    checkedIn: false,
    logged: false,
  },
  {
    id: 3,
    skill: "Logistics",
    status: "Confirmed",     sf: "#2f5a6b",  sb: "#e2eef2",
    taskIcon: "water_drop",
    title: "Drinking water distribution",
    loc: "Colombo South",
    time: "3 Jul · 10:00 – 13:00",
    org: "Sarvodaya",
    note: "Load and distribute 5L water bottles to displaced families at Wellawatte Community Centre.",
    checkedIn: false,
    logged: false,
  },
  {
    id: 4,
    skill: "Coordination",
    status: "Completed",     sf: "#2f6b41",  sb: "#e3f0e6",
    taskIcon: "people",
    title: "Volunteer orientation session",
    loc: "Colombo HQ",
    time: "28 Jun · 09:00 – 11:00",
    org: "Sarvodaya",
    note: "New volunteer briefing and ID registration session.",
    checkedIn: true,
    logged: true,
  },
];

export default function VolTasks() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);

  const checkIn = (id) => {
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, checkedIn: true, status: "Checked in", sf: "#2f6b41", sb: "#e3f0e6" } : t));
    toast.success("Checked in — good luck!");
  };

  const logHours = (id) => {
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, logged: true, status: "Completed", sf: "#2f6b41", sb: "#e3f0e6" } : t));
    toast.success("Hours logged — thank you!");
  };

  return (
    <PortalLayout title="My tasks" subtitle="Check in when you start, log hours when you finish.">
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {tasks.map((t) => (
          <div key={t.id} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20, display: "grid", gridTemplateColumns: "1fr auto", gap: 18, alignItems: "center" }}>
            {/* Left: task info */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: "#3c5a40", background: "#e6efe6", padding: "3px 9px", borderRadius: 999 }}>{t.skill}</span>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: t.sf, background: t.sb, padding: "3px 9px", borderRadius: 999 }}>{t.status}</span>
              </div>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 19, fontWeight: 600, margin: "0 0 5px" }}>{t.title}</h3>
              <div style={{ display: "flex", gap: 16, fontSize: 13, color: "#6b756d", marginBottom: 7, flexWrap: "wrap" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <span className="ms" style={{ fontSize: 16 }}>location_on</span>{t.loc}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <span className="ms" style={{ fontSize: 16 }}>schedule</span>{t.time}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <span className="ms" style={{ fontSize: 16 }}>corporate_fare</span>{t.org}
                </span>
              </div>
              <p style={{ fontSize: 13.5, color: "#525d54", margin: 0, lineHeight: 1.55 }}>{t.note}</p>
            </div>

            {/* Right: action buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: 9, width: 150 }}>
              <button
                onClick={() => !t.checkedIn && checkIn(t.id)}
                disabled={t.checkedIn}
                style={{ border: "none", background: t.checkedIn ? "#a8c4aa" : "#618764", color: "#fff", borderRadius: 10, padding: 11, font: "600 13.5px 'Hanken Grotesk'", cursor: t.checkedIn ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
                <span className="ms" style={{ fontSize: 17 }}>{t.checkedIn ? "check" : "login"}</span>
                {t.checkedIn ? "Checked in" : "Check in"}
              </button>
              <button
                onClick={() => !t.logged && logHours(t.id)}
                disabled={t.logged}
                style={{ border: "1px solid #cdd5cd", background: "#fff", color: t.logged ? "#9aa39b" : "#27302a", borderRadius: 10, padding: 11, font: "600 13.5px 'Hanken Grotesk'", cursor: t.logged ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
                <span className="ms" style={{ fontSize: 17 }}>task_alt</span>
                {t.logged ? "Hours logged" : "Log hours"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
