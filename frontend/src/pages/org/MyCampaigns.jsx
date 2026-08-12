import { useNavigate } from "react-router-dom";
import { useState } from "react";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import toast from "react-hot-toast";
import useFetch from "../../hooks/useFetch.js";
import { fetchOrgCampaigns, closeCampaign, updateCampaign } from "../../services/campaignService.js";
import { campaignImage } from "../../utils/campaignImage.js";

const TYPE_ICON = { Flood: "waves", Landslide: "landslide", Cyclone: "cyclone", Drought: "water_drop", Storm: "storm" };
const TYPE_TINT = {
  Flood: "linear-gradient(135deg,#146C94,#146C94)",
  Landslide: "linear-gradient(135deg,#F28C28,#C62828)",
  Cyclone: "linear-gradient(135deg,#0A2947,#146C94)",
  Drought: "linear-gradient(135deg,#c4a85a,#a08030)",
  Storm: "linear-gradient(135deg,#5B825E,#5B825E)",
};
const STATUS_STYLE = {
  pending: { label: "Pending", fg: "#F28C28", bg: "#FFF1E3" },
  active:  { label: "Active",  fg: "#2E7D5B", bg: "#E8F3EE" },
  urgent:  { label: "Urgent",  fg: "#C62828", bg: "#FBE9E9" },
  closed:  { label: "Closed",  fg: "#526273", bg: "#F4F7F9" },
};

function fmtLKR(n) {
  if (n >= 1000000) return `Rs ${(n / 1000000).toFixed(1)}M`;
  return `Rs ${(n / 1000).toFixed(0)}k`;
}

export default function MyCampaigns() {
  const navigate = useNavigate();
  const { data: campaigns, loading, error, refetch } = useFetch(fetchOrgCampaigns);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const beginEdit = (campaign) => setEditing({
    _id: campaign._id,
    originalStatus: campaign.status,
    title: campaign.title || "",
    description: campaign.description || "",
    location: campaign.location || "",
    district: campaign.district || "",
    type: campaign.type || "Flood",
    targetAmount: campaign.targetAmount || "",
    deadline: campaign.deadline ? String(campaign.deadline).slice(0, 10) : "",
    needTypes: (campaign.needTypes || []).join(", "),
  });

  const saveEdit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await updateCampaign(editing._id, {
        title: editing.title,
        description: editing.description,
        location: editing.location,
        district: editing.district,
        type: editing.type,
        targetAmount: Number(editing.targetAmount),
        deadline: editing.deadline,
        needTypes: editing.needTypes.split(",").map((item) => item.trim()).filter(Boolean),
      });
      toast.success(result.message);
      setEditing(null);
      await refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update campaign");
    } finally {
      setSaving(false);
    }
  };

  const handleClose = async (id) => {
    try {
      await closeCampaign(id);
      toast.success("Campaign closed");
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not close campaign");
    }
  };

  return (
    <PortalLayout
      title="My campaigns"
      subtitle="Manage targets, status and reports."
      actions={
        <button onClick={() => navigate("/app/org/create")}
          style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 11, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="ms" style={{ fontSize: 19 }}>add</span>New campaign
        </button>
      }
    >
      {editing && (
        <form onSubmit={saveEdit} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22, marginBottom: 20 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 20, margin: "0 0 5px" }}>Edit campaign</h3>
          {editing.originalStatus !== "pending" && <p style={{ fontSize: 12.5, color: "#F28C28", margin: "0 0 14px" }}>Published campaign changes require admin approval again.</p>}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[{ key: "title", label: "Title" }, { key: "location", label: "Location" }, { key: "district", label: "District" }].map((field) => <label key={field.key} style={{ fontSize: 12.5, fontWeight: 600 }}>{field.label}<input required value={editing[field.key]} onChange={(e) => setEditing((v) => ({ ...v, [field.key]: e.target.value }))} style={{ width: "100%", marginTop: 5, padding: 10, border: "1px solid #D8E0E7", borderRadius: 9, boxSizing: "border-box" }} /></label>)}
            <label style={{ fontSize: 12.5, fontWeight: 600 }}>Disaster type<select value={editing.type} onChange={(e) => setEditing((v) => ({ ...v, type: e.target.value }))} style={{ width: "100%", marginTop: 5, padding: 10, border: "1px solid #D8E0E7", borderRadius: 9, background: "#fff" }}>{["Flood", "Landslide", "Cyclone", "Drought", "Storm"].map((type) => <option key={type}>{type}</option>)}</select></label>
            <label style={{ fontSize: 12.5, fontWeight: 600 }}>Target amount (LKR)<input required type="number" min="1" value={editing.targetAmount} onChange={(e) => setEditing((v) => ({ ...v, targetAmount: e.target.value }))} style={{ width: "100%", marginTop: 5, padding: 10, border: "1px solid #D8E0E7", borderRadius: 9, boxSizing: "border-box" }} /></label>
            <label style={{ fontSize: 12.5, fontWeight: 600 }}>Deadline<input required type="date" value={editing.deadline} onChange={(e) => setEditing((v) => ({ ...v, deadline: e.target.value }))} style={{ width: "100%", marginTop: 5, padding: 10, border: "1px solid #D8E0E7", borderRadius: 9, boxSizing: "border-box" }} /></label>
            <label style={{ fontSize: 12.5, fontWeight: 600, gridColumn: "1/-1" }}>Description<textarea required rows={4} value={editing.description} onChange={(e) => setEditing((v) => ({ ...v, description: e.target.value }))} style={{ width: "100%", marginTop: 5, padding: 10, border: "1px solid #D8E0E7", borderRadius: 9, boxSizing: "border-box" }} /></label>
            <label style={{ fontSize: 12.5, fontWeight: 600, gridColumn: "1/-1" }}>Needs (comma-separated)<input value={editing.needTypes} onChange={(e) => setEditing((v) => ({ ...v, needTypes: e.target.value }))} style={{ width: "100%", marginTop: 5, padding: 10, border: "1px solid #D8E0E7", borderRadius: 9, boxSizing: "border-box" }} /></label>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}><button type="submit" disabled={saving} style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 9, padding: "10px 18px", fontWeight: 600 }}>{saving ? "Saving…" : "Save changes"}</button><button type="button" onClick={() => setEditing(null)} style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 9, padding: "10px 16px", fontWeight: 600 }}>Cancel</button></div>
        </form>
      )}
      {loading && <div style={{ padding: 48, textAlign: "center", color: "#6B7785" }}>Loading campaigns…</div>}
      {error   && <div style={{ padding: 16, color: "#C62828" }}>{error}</div>}

      {!loading && !error && (campaigns || []).length === 0 && (
        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 48, textAlign: "center", color: "#6B7785" }}>
          No campaigns yet. Create your first one to start receiving donations.
        </div>
      )}

      {!loading && !error && (campaigns || []).length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {campaigns.map((c) => {
            const pct = c.targetAmount ? Math.round((c.raisedAmount / c.targetAmount) * 100) : 0;
            const st = STATUS_STYLE[c.status] || STATUS_STYLE.pending;
            const closable = c.status === "active" || c.status === "urgent";
            return (
              <div key={c._id} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 20, display: "grid", gridTemplateColumns: "120px 1fr auto", gap: 20, alignItems: "center" }}>
                {/* Thumbnail */}
                <div style={{ height: 84, borderRadius: 12, background: TYPE_TINT[c.type] || "#146C94", position: "relative", overflow: "hidden" }}>
                  <img
                    src={campaignImage(c)}
                    alt={`${c.title} campaign`}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = campaignImage({ ...c, coverImage: null });
                    }}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,transparent 35%,rgba(0,0,0,.38))" }} />
                  <div style={{ position: "absolute", bottom: 7, left: 9 }}>
                    <span className="ms" style={{ fontSize: 18, color: "#fff" }}>{TYPE_ICON[c.type] || "campaign"}</span>
                  </div>
                </div>

                {/* Details */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 19, fontWeight: 600, margin: 0 }}>{c.title}</h3>
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: st.fg, background: st.bg, padding: "3px 9px", borderRadius: 999 }}>{st.label}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: "#6B7785", marginBottom: 9 }}>{c.district} · {(c.donorCount || 0).toLocaleString()} donors</div>
                  <div style={{ height: 7, background: "#F4F7F9", borderRadius: 6, overflow: "hidden", maxWidth: 380 }}>
                    <div style={{ width: `${Math.min(pct, 100)}%`, height: "100%", background: "#146C94", borderRadius: 6 }} />
                  </div>
                  <div style={{ fontSize: 12.5, color: "#6B7785", marginTop: 6 }}>
                    <b style={{ color: "#0A2947" }}>{fmtLKR(c.raisedAmount || 0)}</b> of {fmtLKR(c.targetAmount || 0)} · {pct}%
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <button onClick={() => beginEdit(c)} disabled={c.status === "closed"}
                    style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#1F2937", display: "flex", alignItems: "center", gap: 7 }}>
                    <span className="ms" style={{ fontSize: 16 }}>edit</span>{c.status === "closed" ? "Closed" : "Edit"}
                  </button>
                  <button onClick={() => navigate("/app/org/updates")}
                    style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#1F2937", display: "flex", alignItems: "center", gap: 7 }}>
                    <span className="ms" style={{ fontSize: 16 }}>receipt_long</span>Fund usage
                  </button>
                  <button onClick={() => handleClose(c._id)} disabled={!closable}
                    style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: closable ? "pointer" : "default", color: "#526273", display: "flex", alignItems: "center", gap: 7, opacity: closable ? 1 : 0.5 }}>
                    <span className="ms" style={{ fontSize: 16 }}>archive</span>Close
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
