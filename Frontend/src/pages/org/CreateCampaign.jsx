import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import { createCampaign } from "../../services/campaignService.js";

const DISASTER_TYPES = ["Flood", "Landslide", "Cyclone", "Drought", "Storm"];
const NEED_TYPES = [
  { key: "food",     label: "Food",     icon: "restaurant" },
  { key: "medicine", label: "Medicine", icon: "medication" },
  { key: "clothes",  label: "Clothes",  icon: "checkroom" },
  { key: "shelter",  label: "Shelter",  icon: "cottage" },
  { key: "water",    label: "Water",    icon: "water_drop" },
  { key: "cash",     label: "Cash",     icon: "payments" },
];

const SL_DISTRICTS = ["Ampara","Anuradhapura","Badulla","Batticaloa","Colombo","Galle","Gampaha","Hambantota","Jaffna","Kalutara","Kandy","Kegalle","Kilinochchi","Kurunegala","Mannar","Matale","Matara","Monaragala","Mullaitivu","Nuwara Eliya","Polonnaruwa","Puttalam","Ratnapura","Trincomalee","Vavuniya"];

export default function CreateCampaign() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [needs, setNeeds] = useState(["food", "medicine"]);
  const [submitting, setSubmitting] = useState(false);
  const [fileName, setFileName] = useState(null);

  const toggleNeed = (key) => setNeeds((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);

  const onSubmit = async (data) => {
    if (needs.length === 0) { toast.error("Select at least one type of need"); return; }
    setSubmitting(true);
    try {
      await createCampaign({
        title: data.name,
        description: data.description,
        location: data.location,
        district: data.district,
        type: data.type,
        targetAmount: Number(data.target),
        deadline: data.deadline,
        needTypes: needs,
      });
      toast.success("Campaign submitted for admin approval!");
      navigate("/app/org/campaigns");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not create campaign");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalLayout title="Create a campaign" subtitle="Submitted campaigns go live after admin approval.">
      <div style={{ maxWidth: 760 }}>
        <button onClick={() => navigate("/app/org/campaigns")}
          style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#618764", fontSize: 13.5, fontWeight: 600, cursor: "pointer", background: "none", border: "none", marginBottom: 20, padding: 0 }}>
          <span className="ms" style={{ fontSize: 18 }}>arrow_back</span>Back to campaigns
        </button>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Campaign name */}
            <div>
              <label style={{ fontSize: 12.5, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 6 }}>Disaster / campaign name</label>
              <input {...register("name", { required: true })} placeholder="e.g. Mannar Storm Surge Relief"
                style={{ width: "100%", border: `1px solid ${errors.name ? "#e05c3a" : "#d7ded7"}`, borderRadius: 10, padding: "12px 13px", font: "400 14px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none" }} />
            </div>

            {/* Location + type */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 6 }}>Specific location</label>
                <input {...register("location", { required: true })} placeholder="e.g. Kelani River Basin"
                  style={{ width: "100%", border: `1px solid ${errors.location ? "#e05c3a" : "#d7ded7"}`, borderRadius: 10, padding: "12px 13px", font: "400 14px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none" }} />
              </div>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 6 }}>District</label>
                <select {...register("district", { required: true })}
                  style={{ width: "100%", border: `1px solid ${errors.district ? "#e05c3a" : "#d7ded7"}`, borderRadius: 10, padding: "12px 13px", font: "400 14px 'Hanken Grotesk'", background: "#fff", outline: "none", boxSizing: "border-box" }}>
                  <option value="">Select district…</option>
                  {SL_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 6 }}>Disaster type</label>
                <select {...register("type", { required: true })}
                  style={{ width: "100%", border: `1px solid ${errors.type ? "#e05c3a" : "#d7ded7"}`, borderRadius: 10, padding: "12px 13px", font: "400 14px 'Hanken Grotesk'", background: "#fff", outline: "none", boxSizing: "border-box" }}>
                  <option value="">Select type…</option>
                  {DISASTER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 6 }}>Target amount (LKR)</label>
                <input {...register("target", { required: true })} type="number" placeholder="3000000"
                  style={{ width: "100%", border: `1px solid ${errors.target ? "#e05c3a" : "#d7ded7"}`, borderRadius: 10, padding: "12px 13px", font: "400 14px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none" }} />
              </div>
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 6 }}>Deadline</label>
                <input {...register("deadline", { required: true })} type="date"
                  style={{ width: "100%", border: `1px solid ${errors.deadline ? "#e05c3a" : "#d7ded7"}`, borderRadius: 10, padding: "12px 13px", font: "400 14px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none" }} />
              </div>
            </div>

            {/* Types of need */}
            <div>
              <label style={{ fontSize: 12.5, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 8 }}>Types of need</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {NEED_TYPES.map((n) => {
                  const sel = needs.includes(n.key);
                  return (
                    <button key={n.key} type="button" onClick={() => toggleNeed(n.key)}
                      style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 13px", borderRadius: 999, border: sel ? "1.5px solid #618764" : "1.5px solid #d7ded7", background: sel ? "#e6efe6" : "#fff", color: sel ? "#2f4a33" : "#5b665d", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>
                      <span className="ms" style={{ fontSize: 15 }}>{n.icon}</span>{n.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            <div>
              <label style={{ fontSize: 12.5, fontWeight: 600, color: "#5b665d", display: "block", marginBottom: 6 }}>Description</label>
              <textarea {...register("description", { required: true })} placeholder="Describe the disaster and how funds will be used…"
                style={{ width: "100%", border: `1px solid ${errors.description ? "#e05c3a" : "#d7ded7"}`, borderRadius: 10, padding: "12px 13px", font: "400 14px 'Hanken Grotesk'", boxSizing: "border-box", height: 90, resize: "none", outline: "none" }} />
            </div>

            {/* Upload dropzone */}
            <label style={{ border: "1.5px dashed #cdd5cd", borderRadius: 12, padding: 22, textAlign: "center", color: "#9aa39b", cursor: "pointer", display: "block" }}>
              <span className="ms" style={{ fontSize: 28, display: "block" }}>add_photo_alternate</span>
              <div style={{ fontSize: 13, marginTop: 6 }}>{fileName ? `Selected: ${fileName}` : "Upload supporting documents & cover photo"}</div>
              <input type="file" accept="image/*,.pdf" style={{ display: "none" }} onChange={(e) => setFileName(e.target.files?.[0]?.name || null)} />
            </label>

            {/* Submit / Cancel */}
            <div style={{ display: "flex", gap: 10 }}>
              <button type="submit" disabled={submitting}
                style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 11, padding: "13px 24px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, opacity: submitting ? 0.7 : 1 }}>
                {submitting ? <span className="ms animate-spin" style={{ fontSize: 18 }}>progress_activity</span> : <span className="ms" style={{ fontSize: 18 }}>send</span>}
                {submitting ? "Submitting…" : "Submit for approval"}
              </button>
              <button type="button" onClick={() => navigate("/app/org/campaigns")}
                style={{ border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", borderRadius: 11, padding: "13px 22px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer" }}>
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>
    </PortalLayout>
  );
}
