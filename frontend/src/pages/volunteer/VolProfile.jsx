import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext.jsx";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import Input from "../../components/ui/Input.jsx";
import { updateProfile } from "../../services/authService.js";

const ALL_SKILLS = ["Medical", "Translation", "Logistics", "Driver", "Coordination", "First Aid", "Construction", "IT Support"];
const ALL_AVAIL  = ["Weekdays", "Evenings", "Weekends", "Emergency"];

export default function VolProfile() {
  const { user, updateUser } = useAuth();

  const [name,   setName]   = useState(user?.name  || "");
  const [loc,    setLoc]    = useState(user?.district || "");
  const [skills, setSkills] = useState(user?.skills || []);
  const [avail,  setAvail]  = useState(user?.availability || []);
  const [mobile, setMobile] = useState(user?.mobile || "");
  const [nic, setNic] = useState(user?.nic || "");
  const [emergencyContact, setEmergencyContact] = useState(user?.emergencyContact || "");
  const [saving, setSaving] = useState(false);

  const toggle = (arr, setArr, val) =>
    setArr((prev) => prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await updateProfile({ name, district: loc, skills, availability: avail, mobile, nic, emergencyContact });
      updateUser(saved);
      toast.success("Profile saved");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  const initial = (name || "V")[0].toUpperCase();

  return (
    <PortalLayout title="Volunteer profile" subtitle="Your skills and availability help organisations match you to the right tasks.">
      <div style={{ maxWidth: 720 }}>
        {/* Account card */}
        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 24, marginBottom: 18 }}>
          {/* Avatar row */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 22 }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#146C94", color: "#fff", display: "grid", placeItems: "center", fontSize: 26, fontWeight: 600, flexShrink: 0 }}>
              {initial}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 17 }}>{name || "Volunteer"}</div>
              <div style={{ fontSize: 13, color: "#6B7785" }}>Volunteer{loc ? ` · ${loc}` : ""}</div>
            </div>
          </div>

          {/* Name + Location */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
            <div>
              <label style={{ fontSize: 12.5, fontWeight: 600, color: "#526273", display: "block", marginBottom: 6 }}>Full name</label>
              <input value={name} onChange={(e) => setName(e.target.value)}
                style={{ width: "100%", border: "1px solid #D8E0E7", borderRadius: 10, padding: "11px 13px", font: "400 14px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none" }} />
            </div>
            <div>
              <label style={{ fontSize: 12.5, fontWeight: 600, color: "#526273", display: "block", marginBottom: 6 }}>Location</label>
              <input value={loc} onChange={(e) => setLoc(e.target.value)}
                style={{ width: "100%", border: "1px solid #D8E0E7", borderRadius: 10, padding: "11px 13px", font: "400 14px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none" }} />
            </div>
          </div>

          {/* Skills */}
          <label style={{ fontSize: 12.5, fontWeight: 600, color: "#526273", display: "block", marginBottom: 8 }}>Skills</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
            {ALL_SKILLS.map((s) => {
              const sel = skills.includes(s);
              return (
                <button key={s} type="button" onClick={() => toggle(skills, setSkills, s)}
                  style={{ padding: "8px 13px", borderRadius: 999, border: sel ? "1.5px solid #146C94" : "1.5px solid #D8E0E7", background: sel ? "#E7F1F6" : "#fff", color: sel ? "#0A2947" : "#526273", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>
                  {s}
                </button>
              );
            })}
          </div>

          {/* Availability */}
          <label style={{ fontSize: 12.5, fontWeight: 600, color: "#526273", display: "block", marginBottom: 8 }}>Availability</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {ALL_AVAIL.map((a) => {
              const sel = avail.includes(a);
              return (
                <button key={a} type="button" onClick={() => toggle(avail, setAvail, a)}
                  style={{ padding: "8px 13px", borderRadius: 999, border: sel ? "1.5px solid #146C94" : "1.5px solid #D8E0E7", background: sel ? "#E7F1F6" : "#fff", color: sel ? "#0A2947" : "#526273", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>
                  {a}
                </button>
              );
            })}
          </div>
        </div>

        {/* Contact card */}
        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 24, marginBottom: 22 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: "0 0 14px" }}>Contact details</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Input label="Email" type="email" defaultValue={user?.email || ""} readOnly />
            <Input label="Mobile number" placeholder="+94 77 123 4567" value={mobile} onChange={(e) => setMobile(e.target.value)} />
            <Input label="National Identity Card (NIC)" placeholder="199012345678" value={nic} onChange={(e) => setNic(e.target.value)} />
            <Input label="Emergency contact" placeholder="+94 71 987 6543" value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} />
          </div>
        </div>

        <button onClick={handleSave} disabled={saving}
          style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 11, padding: "13px 24px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, opacity: saving ? 0.7 : 1 }}>
          {saving ? <span className="ms animate-spin" style={{ fontSize: 18 }}>progress_activity</span> : <span className="ms" style={{ fontSize: 18 }}>save</span>}
          {saving ? "Saving…" : "Save profile"}
        </button>
      </div>
    </PortalLayout>
  );
}
