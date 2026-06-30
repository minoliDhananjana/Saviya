import { useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";

const WEEK_STATS = [
  { value: "4",  label: "Shifts this week" },
  { value: "13h", label: "Scheduled hours" },
  { value: "3",  label: "Locations" },
  { value: "1",  label: "Urgent callout", urgent: true },
];

const CALENDAR = [
  { day: "MON", date: "29", bg: "#fff",    cellBd: "#e6e9e4", dateColor: "#27302a", items: [{ t: "Food distribution · Gampaha", c: "#618764" }] },
  { day: "TUE", date: "30", bg: "#f0f5f0", cellBd: "#618764", dateColor: "#618764", items: [{ t: "Medical camp · Ratnapura", c: "#2f5a6b" }, { t: "ORS distribution · Gampaha", c: "#a8482a" }] },
  { day: "WED", date: "1",  bg: "#fff",    cellBd: "#e6e9e4", dateColor: "#27302a", items: [], empty: true },
  { day: "THU", date: "2",  bg: "#fff",    cellBd: "#e6e9e4", dateColor: "#27302a", items: [{ t: "Water dist. · Colombo", c: "#618764" }] },
  { day: "FRI", date: "3",  bg: "#fff",    cellBd: "#e6e9e4", dateColor: "#27302a", items: [{ t: "Medical follow-up · Ratnapura", c: "#2f5a6b" }] },
  { day: "SAT", date: "4",  bg: "#fff",    cellBd: "#e6e9e4", dateColor: "#27302a", items: [], empty: true },
  { day: "SUN", date: "5",  bg: "#fff",    cellBd: "#e6e9e4", dateColor: "#27302a", items: [], empty: true },
];

const UPCOMING_SHIFTS = [
  { id: 1, taskIcon: "restaurant",      title: "Food distribution — 400 families",  loc: "Gampaha",    time: "Today · 14:00",      status: "Upcoming",   sf: "#9a7423",  sb: "#f4ecd6" },
  { id: 2, taskIcon: "medical_services",title: "Emergency medical camp",             loc: "Ratnapura",  time: "Tomorrow · 09:00",   status: "Confirmed",  sf: "#2f5a6b",  sb: "#e2eef2" },
  { id: 3, taskIcon: "water_drop",      title: "Drinking water distribution",        loc: "Colombo",    time: "3 Jul · 10:00",      status: "Confirmed",  sf: "#2f5a6b",  sb: "#e2eef2" },
  { id: 4, taskIcon: "medical_services",title: "Medical follow-up visit",            loc: "Ratnapura",  time: "3 Jul · 14:00",      status: "Urgent",     sf: "#a8482a",  sb: "#f7e7df" },
];

export default function VolSchedule() {
  const [reminders, setReminders] = useState(true);
  const [weekOffset, setWeekOffset] = useState(0);

  const weekLabel = weekOffset === 0
    ? "29 Jun – 5 Jul 2026"
    : weekOffset > 0
    ? `${6 + weekOffset * 7} Jul – ${12 + weekOffset * 7} Jul 2026`
    : "22 Jun – 28 Jun 2026";

  return (
    <PortalLayout title="Schedule" subtitle="Your upcoming relief shifts. Reminders are sent before each one.">
      {/* Week navigator */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#fff", border: "1px solid #e0e5df", borderRadius: 11, padding: 5 }}>
          <button onClick={() => setWeekOffset((w) => w - 1)}
            style={{ width: 34, height: 34, border: "none", background: "#f2f4f1", borderRadius: 8, cursor: "pointer", display: "grid", placeItems: "center" }}>
            <span className="ms" style={{ fontSize: 18, color: "#46514a" }}>chevron_left</span>
          </button>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: "#27302a", padding: "0 6px" }}>{weekLabel}</span>
          <button onClick={() => setWeekOffset((w) => w + 1)}
            style={{ width: 34, height: 34, border: "none", background: "#f2f4f1", borderRadius: 8, cursor: "pointer", display: "grid", placeItems: "center" }}>
            <span className="ms" style={{ fontSize: 18, color: "#46514a" }}>chevron_right</span>
          </button>
        </div>
      </div>

      {/* Weekly summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 18 }}>
        {WEEK_STATS.map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 14, padding: 16 }}>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 23, fontWeight: 600, lineHeight: 1, color: s.urgent ? "#a8482a" : "#212a24" }}>{s.value}</div>
            <div style={{ fontSize: 12.5, color: "#7c857d", marginTop: 5 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Weekly calendar */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 18, marginBottom: 18 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 10 }}>
          {CALENDAR.map((d) => (
            <div key={d.day} style={{ border: `1px solid ${d.cellBd}`, borderRadius: 12, padding: "11px 10px", minHeight: 140, background: d.bg, display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: "#8a948b", letterSpacing: ".06em" }}>{d.day}</span>
                <span style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, color: d.dateColor }}>{d.date}</span>
              </div>
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", flex: 1 }}>
                {d.items.map((it, i) => (
                  <div key={i} style={{ background: "#f7f9f6", borderLeft: `3px solid ${it.c}`, borderRadius: 6, padding: "7px 8px", fontSize: 11, fontWeight: 600, color: "#27302a", marginBottom: 6, lineHeight: 1.3 }}>{it.t}</div>
                ))}
                {d.empty && <div style={{ margin: "auto", fontSize: 11, color: "#c2c8c1" }}>Rest day</div>}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 16, paddingTop: 14, borderTop: "1px solid #eef1ec", fontSize: 12, color: "#6b756d" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: "#618764", display: "inline-block" }} />Distribution & on-ground</span>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: "#2f5a6b", display: "inline-block" }} />Medical & clinic</span>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: "#a8482a", display: "inline-block" }} />Food relief / urgent</span>
        </div>
      </div>

      {/* Upcoming shifts list */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22, marginBottom: 18 }}>
        <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 6px" }}>Upcoming shifts</h3>
        {UPCOMING_SHIFTS.map((t) => (
          <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 0", borderTop: "1px solid #eef1ec" }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "#eef1ec", display: "grid", placeItems: "center", flexShrink: 0 }}>
              <span className="ms" style={{ fontSize: 20, color: "#618764" }}>{t.taskIcon}</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{t.title}</div>
              <div style={{ fontSize: 12.5, color: "#8a948b" }}>{t.loc} · {t.time}</div>
            </div>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: t.sf, background: t.sb, padding: "4px 10px", borderRadius: 999, whiteSpace: "nowrap" }}>{t.status}</span>
            <button onClick={() => toast.success(`Checked in for: ${t.title}`)}
              style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "8px 13px", font: "600 12.5px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", whiteSpace: "nowrap" }}>
              Check in
            </button>
          </div>
        ))}
      </div>

      {/* Reminder block */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20, display: "flex", alignItems: "center", gap: 14 }}>
        <span className="ms" style={{ fontSize: 24, color: "#618764" }}>notifications_active</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14.5 }}>Reminder notifications are {reminders ? "on" : "off"}</div>
          <div style={{ fontSize: 13, color: "#8a948b" }}>You'll get a reminder 2 hours before each shift and instant alerts for emergency callouts.</div>
        </div>
        <button
          onClick={() => setReminders((r) => !r)}
          style={{ width: 42, height: 24, borderRadius: 999, background: reminders ? "#618764" : "#d7ded7", border: "none", position: "relative", cursor: "pointer", flexShrink: 0, transition: "background .15s" }}>
          <div style={{ position: "absolute", top: 2, left: reminders ? 20 : 2, width: 20, height: 20, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.3)", transition: "left .15s" }} />
        </button>
      </div>
    </PortalLayout>
  );
}
