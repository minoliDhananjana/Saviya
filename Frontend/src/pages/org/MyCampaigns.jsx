import { useNavigate } from "react-router-dom";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import toast from "react-hot-toast";
import useFetch from "../../hooks/useFetch.js";
import { fetchOrgCampaigns, closeCampaign } from "../../services/campaignService.js";

const TYPE_ICON = { Flood: "waves", Landslide: "landslide", Cyclone: "cyclone", Drought: "water_drop", Storm: "storm" };
const TYPE_TINT = {
  Flood: "linear-gradient(135deg,#4a7a9b,#2d5f7a)",
  Landslide: "linear-gradient(135deg,#7a5a3a,#5a3a1a)",
  Cyclone: "linear-gradient(135deg,#4d5a72,#8893ad)",
  Drought: "linear-gradient(135deg,#c4a85a,#a08030)",
  Storm: "linear-gradient(135deg,#5a7a6a,#3a5a4a)",
};
const STATUS_STYLE = {
  pending: { label: "Pending", fg: "#9a7423", bg: "#f4ecd6" },
  active:  { label: "Active",  fg: "#2f6b41", bg: "#e3f0e6" },
  urgent:  { label: "Urgent",  fg: "#a8482a", bg: "#f7e7df" },
  closed:  { label: "Closed",  fg: "#5b665d", bg: "#eef1ec" },
};

function fmtLKR(n) {
  if (n >= 1000000) return `Rs ${(n / 1000000).toFixed(1)}M`;
  return `Rs ${(n / 1000).toFixed(0)}k`;
}

export default function MyCampaigns() {
  const navigate = useNavigate();
  const { data: campaigns, loading, error, refetch } = useFetch(fetchOrgCampaigns);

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
          style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 11, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="ms" style={{ fontSize: 19 }}>add</span>New campaign
        </button>
      }
    >
      {loading && <div style={{ padding: 48, textAlign: "center", color: "#8a948b" }}>Loading campaigns…</div>}
      {error   && <div style={{ padding: 16, color: "#a8482a" }}>{error}</div>}

      {!loading && !error && (campaigns || []).length === 0 && (
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 48, textAlign: "center", color: "#8a948b" }}>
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
              <div key={c._id} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20, display: "grid", gridTemplateColumns: "120px 1fr auto", gap: 20, alignItems: "center" }}>
                {/* Thumbnail */}
                <div style={{ height: 84, borderRadius: 12, background: TYPE_TINT[c.type] || "#618764", position: "relative" }}>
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
                  <div style={{ fontSize: 12.5, color: "#7c857d", marginBottom: 9 }}>{c.district} · {(c.donorCount || 0).toLocaleString()} donors</div>
                  <div style={{ height: 7, background: "#eef1ec", borderRadius: 6, overflow: "hidden", maxWidth: 380 }}>
                    <div style={{ width: `${Math.min(pct, 100)}%`, height: "100%", background: "#618764", borderRadius: 6 }} />
                  </div>
                  <div style={{ fontSize: 12.5, color: "#7c857d", marginTop: 6 }}>
                    <b style={{ color: "#2f4a33" }}>{fmtLKR(c.raisedAmount || 0)}</b> of {fmtLKR(c.targetAmount || 0)} · {pct}%
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <button onClick={() => toast("Editing campaigns isn't available yet", { icon: "🚧" })}
                    style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", display: "flex", alignItems: "center", gap: 7 }}>
                    <span className="ms" style={{ fontSize: 16 }}>edit</span>Edit
                  </button>
                  <button onClick={() => navigate("/app/org/updates")}
                    style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", display: "flex", alignItems: "center", gap: 7 }}>
                    <span className="ms" style={{ fontSize: 16 }}>receipt_long</span>Fund usage
                  </button>
                  <button onClick={() => handleClose(c._id)} disabled={!closable}
                    style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "9px 16px", font: "600 13px 'Hanken Grotesk'", cursor: closable ? "pointer" : "default", color: "#5b665d", display: "flex", alignItems: "center", gap: 7, opacity: closable ? 1 : 0.5 }}>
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
