import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchOrgCampaigns, logFundUsage } from "../../services/campaignService.js";

const EMPTY_FORM = { campaignId: "", text: "", zone: "", amount: "" };
const inputStyle = { width: "100%", border: "1px solid #D8E0E7", borderRadius: 9, padding: "10px 11px", font: "400 13.5px 'Hanken Grotesk'", boxSizing: "border-box", outline: "none", background: "#fff" };

export default function UpdatesPhotos() {
  const { data: campaigns, loading, error, refetch } = useFetch(fetchOrgCampaigns);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const entries = useMemo(() => (campaigns || [])
    .flatMap((campaign) => (campaign.fundUsage || []).map((entry) => ({
      ...entry,
      campaignId: campaign._id,
      campaignTitle: campaign.title,
    })))
    .sort((a, b) => new Date(b.date) - new Date(a.date)), [campaigns]);

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const handleLog = async (event) => {
    event.preventDefault();
    if (!form.campaignId || !form.text.trim() || !form.zone.trim() || !(Number(form.amount) > 0)) {
      toast.error("Select a campaign and complete all fund-usage fields");
      return;
    }

    setSaving(true);
    try {
      await logFundUsage(form.campaignId, {
        text: form.text.trim(),
        zone: form.zone.trim(),
        amount: Number(form.amount),
      });
      toast.success("Fund usage recorded");
      setForm(EMPTY_FORM);
      setShowForm(false);
      await refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not record fund usage");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalLayout
      title="Updates & fund usage"
      subtitle="Record how campaign funds are used. These entries are visible to donors."
      actions={<button onClick={() => setShowForm((value) => !value)} style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 11, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer" }}>{showForm ? "Close form" : "+ Log fund usage"}</button>}
    >
      {showForm && (
        <form onSubmit={handleLog} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22, marginBottom: 18 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 14px" }}>New fund-usage entry</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 2fr 1fr 1fr", gap: 12 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#526273" }}>Campaign
              <select value={form.campaignId} onChange={update("campaignId")} style={{ ...inputStyle, marginTop: 5 }}>
                <option value="">Select campaign</option>
                {(campaigns || []).map((campaign) => <option key={campaign._id} value={campaign._id}>{campaign.title}</option>)}
              </select>
            </label>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#526273" }}>Description
              <input value={form.text} onChange={update("text")} placeholder="e.g. Emergency medical supplies" style={{ ...inputStyle, marginTop: 5 }} />
            </label>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#526273" }}>Zone
              <input value={form.zone} onChange={update("zone")} placeholder="e.g. Ratnapura" style={{ ...inputStyle, marginTop: 5 }} />
            </label>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#526273" }}>Amount (LKR)
              <input type="number" min="1" value={form.amount} onChange={update("amount")} placeholder="250000" style={{ ...inputStyle, marginTop: 5 }} />
            </label>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 15 }}>
            <button type="submit" disabled={saving} style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 9, padding: "10px 18px", fontWeight: 600, cursor: "pointer", opacity: saving ? .65 : 1 }}>{saving ? "Saving..." : "Save entry"}</button>
            <button type="button" onClick={() => setShowForm(false)} disabled={saving} style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 9, padding: "10px 16px", fontWeight: 600, cursor: "pointer" }}>Cancel</button>
          </div>
        </form>
      )}

      {loading && <div style={{ padding: 48, textAlign: "center", color: "#6B7785" }}>Loading fund usage...</div>}
      {error && <div style={{ padding: 18, color: "#C62828", background: "#FBE9E9", borderRadius: 12 }}>{error}</div>}
      {!loading && !error && (campaigns || []).length === 0 && <div style={{ padding: 48, textAlign: "center", color: "#6B7785", background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16 }}>Create a campaign before recording fund usage.</div>}
      {!loading && !error && (campaigns || []).length > 0 && entries.length === 0 && <div style={{ padding: 48, textAlign: "center", color: "#6B7785", background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16 }}>No fund-usage records yet.</div>}

      {!loading && !error && entries.length > 0 && (
        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 2fr 1fr 1fr 1fr", gap: 14, padding: "14px 22px", background: "#F4F7F9", color: "#6B7785", fontSize: 12, fontWeight: 600, textTransform: "uppercase" }}><div>Campaign</div><div>Description</div><div>Zone</div><div>Date</div><div>Amount</div></div>
          {entries.map((entry) => (
            <div key={entry._id} style={{ display: "grid", gridTemplateColumns: "1.4fr 2fr 1fr 1fr 1fr", gap: 14, padding: "15px 22px", borderTop: "1px solid #F4F7F9", alignItems: "center", fontSize: 13.5 }}>
              <div style={{ fontWeight: 600 }}>{entry.campaignTitle}</div>
              <div>{entry.text}</div>
              <div style={{ color: "#526273" }}>{entry.zone}</div>
              <div style={{ color: "#6B7785" }}>{entry.date ? new Date(entry.date).toLocaleDateString() : "—"}</div>
              <div style={{ fontWeight: 700, color: "#0A2947" }}>Rs {(entry.amount || 0).toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 18, padding: 16, borderRadius: 12, background: "#E7F1F6", color: "#0A2947", fontSize: 13 }}>
        Field-photo persistence is intentionally disabled until secure image storage is connected; the previous demo photos have been removed.
      </div>
    </PortalLayout>
  );
}
