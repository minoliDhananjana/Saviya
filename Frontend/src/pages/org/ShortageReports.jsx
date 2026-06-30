import { useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";

const INITIAL_SHORTAGES = [
  { id: 1, item: "Rice (25 kg bags)",   type: "Food",     zone: "Gampaha",   have: 120, need: 500, uf: "#a8482a", ub: "#f7e7df" },
  { id: 2, item: "Drinking water (5L)", type: "Water",    zone: "Ratnapura", have: 80,  need: 300, uf: "#a8482a", ub: "#f7e7df" },
  { id: 3, item: "First aid kits",      type: "Medicine", zone: "Colombo",   have: 40,  need: 100, uf: "#9a7423", ub: "#f4ecd6" },
  { id: 4, item: "Blankets",            type: "Clothes",  zone: "Vavuniya",  have: 60,  need: 150, uf: "#9a7423", ub: "#f4ecd6" },
  { id: 5, item: "Oral rehydration",    type: "Medicine", zone: "Mannar",    have: 200, need: 400, uf: "#9a7423", ub: "#f4ecd6" },
  { id: 6, item: "Tinned fish",         type: "Food",     zone: "Gampaha",   have: 300, need: 600, uf: "#2f6b41", ub: "#e3f0e6" },
];

function getPriorityStyle(have, need) {
  const pct = have / need;
  if (pct < 0.35) return { uf: "#a8482a", ub: "#f7e7df" };
  if (pct < 0.6)  return { uf: "#9a7423", ub: "#f4ecd6" };
  return { uf: "#2f6b41", ub: "#e3f0e6" };
}

export default function ShortageReports() {
  const [shortages, setShortages] = useState(INITIAL_SHORTAGES);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ item: "", type: "Food", zone: "", have: "", need: "" });

  const handleLog = () => {
    if (!form.item || !form.zone || !form.have || !form.need) { toast.error("Fill in all fields"); return; }
    const { uf, ub } = getPriorityStyle(Number(form.have), Number(form.need));
    setShortages((prev) => [...prev, { id: Date.now(), item: form.item, type: form.type, zone: form.zone, have: Number(form.have), need: Number(form.need), uf, ub }]);
    setForm({ item: "", type: "Food", zone: "", have: "", need: "" });
    setShowForm(false);
    toast.success("Shortage logged");
  };

  return (
    <PortalLayout
      title="Shortage reports"
      subtitle="Log current shortages by type and zone. Visible to donors & admin."
      actions={
        <button onClick={() => setShowForm(true)}
          style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 11, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="ms" style={{ fontSize: 19 }}>add</span>Log shortage
        </button>
      }
    >
      {/* Log shortage form */}
      {showForm && (
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22, marginBottom: 18 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: "0 0 14px" }}>Log new shortage</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 0.8fr 0.8fr", gap: 12, marginBottom: 14 }}>
            {[
              { label: "Supply item", key: "item", placeholder: "e.g. Rice (25 kg bags)" },
              { label: "Zone",        key: "zone", placeholder: "e.g. Gampaha" },
            ].map((f) => (
              <div key={f.key}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 5 }}>{f.label}</label>
                <input value={form[f.key]} onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder}
                  style={{ width: "100%", border: "1px solid #d7ded7", borderRadius: 9, padding: "9px 11px", font: "400 13.5px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none" }} />
              </div>
            ))}
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 5 }}>Type</label>
              <select value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                style={{ width: "100%", border: "1px solid #d7ded7", borderRadius: 9, padding: "9px 11px", font: "400 13.5px 'Hanken Grotesk'", background: "#fff", outline: "none", boxSizing: "border-box" }}>
                {["Food","Water","Medicine","Clothes","Shelter"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 5 }}>Have</label>
              <input type="number" value={form.have} onChange={(e) => setForm((p) => ({ ...p, have: e.target.value }))} placeholder="80"
                style={{ width: "100%", border: "1px solid #d7ded7", borderRadius: 9, padding: "9px 11px", font: "400 13.5px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none" }} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 5 }}>Need</label>
              <input type="number" value={form.need} onChange={(e) => setForm((p) => ({ ...p, need: e.target.value }))} placeholder="300"
                style={{ width: "100%", border: "1px solid #d7ded7", borderRadius: 9, padding: "9px 11px", font: "400 13.5px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none" }} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={handleLog}
              style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 9, padding: "9px 18px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>
              Save
            </button>
            <button onClick={() => setShowForm(false)}
              style={{ border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr 1.4fr 1fr", gap: 14, padding: "14px 22px", background: "#f6f7f4", borderBottom: "1px solid #e6e9e4", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em", color: "#8a948b" }}>
          <div>Supply item</div><div>Type</div><div>Zone</div><div>Stock level</div><div>Priority</div>
        </div>
        {shortages.map((s) => {
          const pct = Math.min(100, Math.round((s.have / s.need) * 100));
          const gap = s.need - s.have;
          return (
            <div key={s.id} style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr 1.4fr 1fr", gap: 14, padding: "16px 22px", borderBottom: "1px solid #eef1ec", alignItems: "center" }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{s.item}</div>
              <div style={{ fontSize: 13, color: "#5b665d" }}>{s.type}</div>
              <div style={{ fontSize: 13, color: "#5b665d" }}>{s.zone}</div>
              <div>
                <div style={{ height: 7, background: "#eef1ec", borderRadius: 6, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: "#618764", borderRadius: 6 }} />
                </div>
                <div style={{ fontSize: 11.5, color: "#9aa39b", marginTop: 4 }}>{s.have} / {s.need}</div>
              </div>
              <div>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: s.uf, background: s.ub, padding: "4px 10px", borderRadius: 999 }}>
                  {gap > 0 ? `${gap} short` : "Sufficient"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </PortalLayout>
  );
}
