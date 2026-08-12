import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext.jsx";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import Input from "../../components/ui/Input.jsx";
import { updateProfile } from "../../services/authService.js";

const CAUSES = ["Floods", "Landslides", "Cyclones", "Drought", "Medical", "Shelter"];

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      style={{ width: 44, height: 24, borderRadius: 999, border: "none", cursor: "pointer", background: checked ? "#146C94" : "#D8E0E7", position: "relative", transition: "background .15s", flexShrink: 0 }}
    >
      <span style={{ position: "absolute", top: 3, left: checked ? 23 : 3, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left .15s", boxShadow: "0 1px 3px rgba(0,0,0,.2)" }} />
    </button>
  );
}

export default function DonorProfile() {
  const { user, updateUser } = useAuth();
  const { register, handleSubmit } = useForm({
    defaultValues: { name: user?.name || "", email: user?.email || "", nic: user?.nic || "", mobile: user?.mobile || "", dob: user?.dob ? String(user.dob).slice(0, 10) : "", district: user?.district || "", address: user?.address || "", taxName: user?.givingPreferences?.taxReceiptName || user?.name || "", defaultType: user?.givingPreferences?.defaultType || "cash" },
  });

  const [causes,  setCauses]  = useState(user?.givingPreferences?.causes || []);
  const [anon,    setAnon]    = useState(user?.givingPreferences?.donateAnonymously || false);
  const [notif,   setNotif]   = useState(user?.emailNotifications || { confirmations: true, milestones: true, closure: true });
  const [saving,  setSaving]  = useState(false);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const saved = await updateProfile({
        name: data.name,
        nic: data.nic,
        mobile: data.mobile,
        dob: data.dob || null,
        district: data.district,
        address: data.address,
        givingPreferences: {
          taxReceiptName: data.taxName,
          defaultType: data.defaultType,
          causes,
          donateAnonymously: anon,
        },
        emailNotifications: notif,
      });
      updateUser(saved);
      toast.success("Profile saved");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  const toggleCause = (c) => setCauses((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);

  const initial = (user?.name || "U")[0].toUpperCase();

  return (
    <PortalLayout title="Profile & settings" subtitle="Update your account details and notification preferences.">
      <div style={{ maxWidth: 720 }}>
        <form onSubmit={handleSubmit(onSubmit)}>

          {/* Account details */}
          <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 24, marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 22 }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#146C94", color: "#fff", display: "grid", placeItems: "center", fontSize: 26, fontWeight: 600, flexShrink: 0 }}>{initial}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 17 }}>{user?.name}</div>
                <div style={{ fontSize: 13, color: "#6B7785" }}>Donor · {user?.district || "Sri Lanka"}</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Input label="Full name"  {...register("name")} />
              <Input label="National Identity Card (NIC) no." placeholder="199012345678" {...register("nic")} />
              <Input label="Email" type="email" {...register("email")} readOnly />
              <Input label="Mobile number" placeholder="+94 77 123 4567" {...register("mobile")} />
              <Input label="Date of birth" type="date" {...register("dob")} />
              <Input label="District"   placeholder="Colombo" {...register("district")} />
              <div style={{ gridColumn: "1 / -1" }}>
                <Input label="Residential address" placeholder="14 Park Road, Colombo 05" {...register("address")} />
              </div>
            </div>
          </div>

          {/* Giving preferences */}
          <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 24, marginBottom: 18 }}>
            <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: "0 0 4px" }}>Giving preferences</h3>
            <p style={{ fontSize: 13, color: "#6B7785", margin: "0 0 16px" }}>Used to personalise your feed and your tax-deductible receipts.</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
              <Input label="Name on tax receipt" {...register("taxName")} />
              <div className="flex flex-col gap-1.5">
                <label style={{ fontSize: 14, fontWeight: 600, color: "#1F2937" }}>Default donation type</label>
                <select {...register("defaultType")} style={{ border: "1px solid #D8E0E7", borderRadius: 10, padding: "10px 13px", font: "400 14px 'Hanken Grotesk'", outline: "none", background: "#fff", color: "#1F2937" }}>
                  {["cash","food","medicine","clothes"].map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
            </div>

            <label style={{ fontSize: 12.5, fontWeight: 600, color: "#526273", display: "block", marginBottom: 8 }}>Causes I care about</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
              {CAUSES.map((c) => {
                const sel = causes.includes(c);
                return (
                  <button key={c} type="button" onClick={() => toggleCause(c)}
                    style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 13px", borderRadius: 999, border: sel ? "1.5px solid #146C94" : "1.5px solid #D8E0E7", background: sel ? "#E7F1F6" : "#fff", color: sel ? "#0A2947" : "#526273", font: "600 12.5px 'Hanken Grotesk'", cursor: "pointer" }}>
                    {c}
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Donate anonymously</div>
                <div style={{ fontSize: 12.5, color: "#6B7785" }}>Your name won't appear on public donor lists</div>
              </div>
              <Toggle checked={anon} onChange={setAnon} label="Donate anonymously" />
            </div>
          </div>

          {/* Notifications */}
          <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 24, marginBottom: 22 }}>
            <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: "0 0 4px" }}>Email notifications</h3>
            <p style={{ fontSize: 13, color: "#6B7785", margin: "0 0 16px" }}>Choose which updates you'd like to receive by email.</p>
            {[
              { key: "confirmations", label: "Donation confirmations", sub: "Receipt email after each donation" },
              { key: "milestones",    label: "Campaign milestones",    sub: "When a campaign you supported reaches a goal" },
              { key: "closure",       label: "Campaign closure",       sub: "Final impact report when a campaign closes" },
            ].map((n) => (
              <div key={n.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 14, marginBottom: 14, borderBottom: "1px solid #F4F7F9" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{n.label}</div>
                  <div style={{ fontSize: 12.5, color: "#6B7785" }}>{n.sub}</div>
                </div>
                <Toggle checked={notif[n.key]} onChange={(v) => setNotif((p) => ({ ...p, [n.key]: v }))} label={n.label} />
              </div>
            ))}
          </div>

          <button type="submit" disabled={saving}
            style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 11, padding: "12px 28px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 6px 16px -6px rgba(20,108,148,.7)", opacity: saving ? .7 : 1 }}>
            {saving ? <span className="ms animate-spin" style={{ fontSize: 18 }}>progress_activity</span> : <span className="ms" style={{ fontSize: 18 }}>save</span>}
            {saving ? "Saving…" : "Save changes"}
          </button>
        </form>
      </div>
    </PortalLayout>
  );
}
