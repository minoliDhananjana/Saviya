import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import DonateModal from "../../components/DonateModal.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchCampaigns, fetchCampaign } from "../../services/campaignService.js";
import toast from "react-hot-toast";
import { campaignImage } from "../../utils/campaignImage.js";

const CHIPS = ["All", "Flood", "Landslide", "Cyclone", "Drought", "Storm"];
const TYPE_ICONS = { Flood: "flood", Landslide: "landslide", Cyclone: "cyclone", Drought: "water_drop", Storm: "storm" };
const TYPE_TINTS = {
  Flood:     "linear-gradient(135deg,#0A2947,#146C94)",
  Landslide: "linear-gradient(135deg,#5B825E,#2E7D5B)",
  Cyclone:   "linear-gradient(135deg,#0A2947,#146C94)",
  Drought:   "linear-gradient(135deg,#F28C28,#F28C28)",
  Storm:     "linear-gradient(135deg,#0A2947,#146C94)",
};
const fmt = (n) => n >= 1000000 ? `Rs ${(n / 1000000).toFixed(1)}M` : `Rs ${(n / 1000).toFixed(0)}K`;
const urgStyle = (status) =>
  status === "urgent"
    ? { label: "Critical", fg: "#C62828", bg: "#FBE9E9" }
    : { label: "Active",   fg: "#2E7D5B", bg: "#E8F3EE" };

export default function BrowseCampaigns() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("All");
  const [donate, setDonate] = useState(null);
  const [openingDonation, setOpeningDonation] = useState(null);

  const openDonation = async (campaignId) => {
    setOpeningDonation(campaignId);
    try {
      setDonate(await fetchCampaign(campaignId));
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not load payment details");
    } finally {
      setOpeningDonation(null);
    }
  };

  const { data: campaigns, loading, error } = useFetch(
    () => fetchCampaigns(filter === "All" ? null : filter),
    [filter]
  );

  return (
    <PortalLayout title="Browse campaigns" subtitle={`${campaigns?.length ?? "—"} active campaigns across Sri Lanka.`}>
      {/* Filter chips */}
      <div style={{ display: "flex", gap: 9, flexWrap: "wrap", marginBottom: 22 }}>
        {CHIPS.map((chip) => {
          const active = filter === chip;
          return (
            <button key={chip} onClick={() => setFilter(chip)}
              style={{ border: `1px solid ${active ? "#146C94" : "#D8E0E7"}`, background: active ? "#146C94" : "#fff", color: active ? "#fff" : "#1F2937", borderRadius: 999, padding: "8px 15px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>
              {chip}
            </button>
          );
        })}
      </div>

      {loading && <div style={{ padding: 48, textAlign: "center", color: "#6B7785", fontSize: 14 }}>Loading campaigns…</div>}
      {error   && <div style={{ padding: 24, background: "#FBE9E9", border: "1px solid #FBE9E9", borderRadius: 12, color: "#C62828", fontSize: 14 }}>{error}</div>}

      {!loading && !error && campaigns && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
          {campaigns.length === 0 && (
            <div style={{ gridColumn: "1/-1", padding: 48, textAlign: "center", color: "#6B7785", fontSize: 14 }}>No campaigns found.</div>
          )}
          {campaigns.map((c) => {
            const pct = c.targetAmount > 0 ? Math.round((c.raisedAmount / c.targetAmount) * 100) : 0;
            const urg = urgStyle(c.status);
            const tint = TYPE_TINTS[c.type] || TYPE_TINTS.Flood;
            const typeIcon = TYPE_ICONS[c.type] || "campaign";
            const daysLeft = Math.max(0, Math.ceil((new Date(c.deadline) - Date.now()) / 86400000));
            return (
              <div key={c._id} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                <div style={{ height: 160, background: tint, position: "relative", overflow: "hidden" }}>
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
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(0,0,0,.35) 100%)" }} />
                  <div style={{ position: "absolute", top: 11, left: 11, display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,.92)", padding: "4px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 600, color: "#0A2947" }}>
                    <span className="ms" style={{ fontSize: 14 }}>{typeIcon}</span>{c.type}
                  </div>
                  <div style={{ position: "absolute", top: 11, right: 11, fontSize: 11, fontWeight: 600, color: urg.fg, background: urg.bg, padding: "4px 9px", borderRadius: 999 }}>{urg.label}</div>
                  <div style={{ position: "absolute", bottom: 9, left: 11, fontSize: 9.5, color: "rgba(255,255,255,.85)" }}>{c.location}</div>
                </div>
                <div style={{ padding: "15px 16px 17px", display: "flex", flexDirection: "column", flex: 1 }}>
                  <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 4px", lineHeight: 1.2 }}>{c.title}</h3>
                  <div style={{ fontSize: 12.5, color: "#6B7785", marginBottom: 12 }}>by {c.organisation?.orgName || "Organisation"}</div>
                  <div style={{ height: 7, background: "#F4F7F9", borderRadius: 6, overflow: "hidden", marginTop: "auto" }}>
                    <div style={{ width: `${Math.min(pct, 100)}%`, height: "100%", background: "#146C94", borderRadius: 6 }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12.5 }}>
                    <span style={{ fontWeight: 600, color: "#0A2947" }}>{fmt(c.raisedAmount)}</span>
                    <span style={{ color: "#6B7785" }}>{pct}% · {daysLeft}d left</span>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                    <button disabled={openingDonation === c._id} onClick={() => openDonation(c._id)} style={{ flex: 1, border: "none", background: "#146C94", color: "#fff", borderRadius: 9, padding: 10, font: "600 13.5px 'Hanken Grotesk'", cursor: "pointer", opacity: openingDonation === c._id ? 0.7 : 1 }}>{openingDonation === c._id ? "Loading…" : "Donate"}</button>
                    <button onClick={() => navigate(`/app/donor/campaign/${c._id}`)} style={{ border: "1px solid #D8E0E7", background: "#fff", color: "#1F2937", borderRadius: 9, padding: "10px 13px", font: "600 13.5px 'Hanken Grotesk'", cursor: "pointer" }}>Details</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {donate && <DonateModal campaign={donate} onClose={() => setDonate(null)} />}
    </PortalLayout>
  );
}
