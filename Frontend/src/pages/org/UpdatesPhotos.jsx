import { useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";

const FUND_USAGE = [
  { id: 1, text: "Rice & dry rations — 400 families",   zone: "Gampaha",   date: "27 Jun 2026", amount: 480000 },
  { id: 2, text: "Emergency medical supplies",           zone: "Ratnapura", date: "25 Jun 2026", amount: 215000 },
  { id: 3, text: "Temporary shelter materials",         zone: "Gampaha",   date: "23 Jun 2026", amount: 320000 },
  { id: 4, text: "Drinking water (5L) — 1,200 bottles", zone: "Colombo",   date: "20 Jun 2026", amount: 96000 },
];

const FIELD_PHOTOS = [
  { id: 1, tint: "linear-gradient(135deg,#4a7a9b,#2d5f7a)", cap: "Food distribution · Gampaha" },
  { id: 2, tint: "linear-gradient(135deg,#618764,#2f4a33)", cap: "Volunteer check-in · Ratnapura" },
  { id: 3, tint: "linear-gradient(135deg,#9a7423,#6b5018)", cap: "Shelter setup · Colombo" },
  { id: 4, tint: "linear-gradient(135deg,#7a5a3a,#5a3a1a)", cap: "Medical camp · Gampaha" },
];

export default function UpdatesPhotos() {
  const [photos, setPhotos] = useState(FIELD_PHOTOS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ text: "", zone: "", amount: "" });

  const handleLog = () => {
    if (!form.text || !form.zone || !form.amount) { toast.error("Fill in all fields"); return; }
    toast.success("Fund usage logged");
    setShowForm(false);
    setForm({ text: "", zone: "", amount: "" });
  };

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const newPhoto = {
      id: Date.now(),
      tint: "linear-gradient(135deg,#3c5a40,#2a3f2c)",
      cap: file.name.replace(/\.[^.]+$/, ""),
    };
    setPhotos((prev) => [newPhoto, ...prev]);
    toast.success("Photo uploaded");
  };

  return (
    <PortalLayout
      title="Updates & fund usage"
      subtitle="Log purchases and post field photos — visible to all donors."
      actions={
        <button onClick={() => setShowForm(true)}
          style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 11, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="ms" style={{ fontSize: 19 }}>add</span>Log fund usage
        </button>
      }
    >
      {/* Log form */}
      {showForm && (
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22, marginBottom: 18 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: "0 0 14px" }}>Log fund usage</h3>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 12, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 5 }}>Description</label>
              <input value={form.text} onChange={(e) => setForm((p) => ({ ...p, text: e.target.value }))} placeholder="e.g. Rice & dry rations — 400 families"
                style={{ width: "100%", border: "1px solid #d7ded7", borderRadius: 9, padding: "9px 11px", font: "400 13.5px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none" }} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 5 }}>Zone</label>
              <input value={form.zone} onChange={(e) => setForm((p) => ({ ...p, zone: e.target.value }))} placeholder="e.g. Gampaha"
                style={{ width: "100%", border: "1px solid #d7ded7", borderRadius: 9, padding: "9px 11px", font: "400 13.5px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none" }} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 5 }}>Amount (LKR)</label>
              <input type="number" value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} placeholder="480000"
                style={{ width: "100%", border: "1px solid #d7ded7", borderRadius: 9, padding: "9px 11px", font: "400 13.5px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none" }} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={handleLog}
              style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 9, padding: "9px 18px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>Save</button>
            <button onClick={() => setShowForm(false)}
              style={{ border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 18 }}>
        {/* Fund usage log */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 6px" }}>Fund usage log</h3>
          {FUND_USAGE.map((f) => (
            <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 0", borderTop: "1px solid #eef1ec" }}>
              <span className="ms" style={{ fontSize: 20, color: "#618764" }}>check_circle</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, fontSize: 14 }}>{f.text}</div>
                <div style={{ fontSize: 12, color: "#9aa39b" }}>{f.zone} · {f.date}</div>
              </div>
              <div style={{ fontWeight: 600, fontSize: 13.5, color: "#2f4a33" }}>Rs {f.amount.toLocaleString()}</div>
            </div>
          ))}
        </div>

        {/* Field photos */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: 0 }}>Field photos</h3>
            <label style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "7px 13px", font: "600 12.5px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", display: "flex", alignItems: "center", gap: 6 }}>
              <span className="ms" style={{ fontSize: 16 }}>upload</span>Upload
              <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleUpload} />
            </label>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 11 }}>
            {photos.slice(0, 4).map((p) => (
              <div key={p.id} style={{ height: 100, borderRadius: 11, background: p.tint, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.45) 100%)" }} />
                <div style={{ position: "absolute", bottom: 7, left: 9, right: 9, color: "#fff", fontSize: 11 }}>{p.cap}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
