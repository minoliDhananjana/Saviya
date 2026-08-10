import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PublicLayout from "../components/layout/PublicLayout.jsx";
import useFetch from "../hooks/useFetch.js";
import { fetchCampaigns } from "../services/campaignService.js";
import { campaignImage } from "../utils/campaignImage.js";

const CHIPS = ["All", "Flood", "Landslide", "Cyclone", "Drought", "Storm"];
const TYPE_ICONS = { Flood: "flood", Landslide: "landslide", Cyclone: "cyclone", Drought: "water_drop", Storm: "storm" };

const fmt = (n) => n >= 1000000 ? `Rs ${(n / 1000000).toFixed(1)}M` : `Rs ${(n / 1000).toFixed(0)}K`;
const urgStyle = (status) =>
  status === "urgent"
    ? { label: "Critical", fg: "#C62828", bg: "#FBE9E9" }
    : { label: "Active",   fg: "#2E7D5B", bg: "#E8F3EE" };

function CampaignCard({ c, onDetails, onDonate }) {
  const pct = c.targetAmount > 0 ? Math.round((c.raisedAmount / c.targetAmount) * 100) : 0;
  const urg = urgStyle(c.status);
  const typeIcon = TYPE_ICONS[c.type] || "campaign";
  const daysLeft = Math.max(0, Math.ceil((new Date(c.deadline) - Date.now()) / 86400000));

  return (
    <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 18, overflow: "hidden", boxShadow: "0 1px 2px rgba(31,41,55,.04)", display: "flex", flexDirection: "column" }}>
      <button onClick={onDetails} style={{ all: "unset", cursor: "pointer", display: "block", height: 150, position: "relative", backgroundImage: `url(${campaignImage(c)})`, backgroundSize: "cover", backgroundPosition: "center" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,.05) 40%,rgba(0,0,0,.45) 100%)" }} />
        <div style={{ position: "absolute", top: 13, left: 13, display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,.92)", padding: "5px 11px", borderRadius: 999, fontSize: 12, fontWeight: 600, color: "#0A2947" }}>
          <span className="ms" style={{ fontSize: 15 }}>{typeIcon}</span>{c.type}
        </div>
        <div style={{ position: "absolute", top: 13, right: 13, fontSize: 11.5, fontWeight: 600, color: urg.fg, background: urg.bg, padding: "5px 10px", borderRadius: 999 }}>
          {urg.label}
        </div>
        <div style={{ position: "absolute", bottom: 11, left: 13, fontSize: 10, color: "rgba(255,255,255,.9)", letterSpacing: ".05em" }}>
          {c.location}
        </div>
      </button>

      <div style={{ padding: "17px 18px 19px", display: "flex", flexDirection: "column", flex: 1 }}>
        <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 20, fontWeight: 600, margin: "0 0 5px", lineHeight: 1.2, cursor: "pointer" }} onClick={onDetails}>{c.title}</h3>
        <div style={{ fontSize: 13, color: "#6B7785", marginBottom: 10 }}>by {c.organisation?.orgName || "Organisation"}</div>
        <p style={{ fontSize: 13, lineHeight: 1.55, color: "#526273", margin: "0 0 14px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {c.description}
        </p>

        {c.needTypes?.length > 0 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
            {c.needTypes.slice(0, 3).map((n) => (
              <span key={n} style={{ fontSize: 11, fontWeight: 600, color: "#5B825E", background: "#E7F1F6", padding: "3px 9px", borderRadius: 999 }}>{n}</span>
            ))}
          </div>
        )}

        <div style={{ height: 8, background: "#F4F7F9", borderRadius: 6, overflow: "hidden", marginTop: "auto" }}>
          <div style={{ width: `${Math.min(pct, 100)}%`, height: "100%", background: "#146C94", borderRadius: 6 }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 9, fontSize: 13 }}>
          <span style={{ fontWeight: 600, color: "#0A2947" }}>{fmt(c.raisedAmount)}</span>
          <span style={{ color: "#6B7785" }}>{pct}% of {fmt(c.targetAmount)}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 7, margin: "14px 0 16px", fontSize: 12.5, color: "#6B7785" }}>
          <span className="ms" style={{ fontSize: 16 }}>group</span>{(c.donorCount || 0).toLocaleString()} donors
          <span style={{ margin: "0 4px" }}>·</span>
          <span className="ms" style={{ fontSize: 16 }}>schedule</span>{daysLeft} days left
        </div>

        <div style={{ display: "flex", gap: 9 }}>
          <button onClick={onDonate} style={{ flex: 1, border: "none", background: "#146C94", color: "#fff", borderRadius: 10, padding: 11, font: "600 14px 'Hanken Grotesk'", cursor: "pointer" }}>
            Donate
          </button>
          <button onClick={onDetails} style={{ border: "1px solid #D8E0E7", background: "#fff", color: "#1F2937", borderRadius: 10, padding: "11px 14px", font: "600 14px 'Hanken Grotesk'", cursor: "pointer" }}>
            Details
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CampaignsPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("All");

  const { data: campaigns, loading, error } = useFetch(
    () => fetchCampaigns(filter === "All" ? null : filter),
    [filter]
  );

  return (
    <PublicLayout>
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "56px 28px 20px" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase", color: "#146C94", marginBottom: 8 }}>Active relief campaigns</div>
          <h1 style={{ fontFamily: "'Newsreader',serif", fontSize: 40, fontWeight: 600, letterSpacing: "-.02em", margin: "0 0 12px", color: "#1F2937" }}>Where help is needed now</h1>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: "#526273", margin: "0 auto", maxWidth: 560 }}>
            Every campaign below is run by a verified organisation and tracked from your donation to the family it reaches.
          </p>
        </div>

        {/* Filter chips */}
        <div style={{ display: "flex", justifyContent: "center", gap: 9, flexWrap: "wrap", marginBottom: 32 }}>
          {CHIPS.map((chip) => {
            const active = filter === chip;
            return (
              <button key={chip} onClick={() => setFilter(chip)}
                style={{ border: `1px solid ${active ? "#146C94" : "#D8E0E7"}`, background: active ? "#146C94" : "#fff", color: active ? "#fff" : "#1F2937", borderRadius: 999, padding: "8px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>
                {chip}
              </button>
            );
          })}
        </div>

        {loading && <div style={{ padding: 60, textAlign: "center", color: "#6B7785", fontSize: 14 }}>Loading campaigns…</div>}
        {error && <div style={{ maxWidth: 500, margin: "0 auto", padding: 24, background: "#FBE9E9", border: "1px solid #FBE9E9", borderRadius: 12, color: "#C62828", fontSize: 14, textAlign: "center" }}>{error}</div>}

        {!loading && !error && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 22, paddingBottom: 40 }}>
            {(campaigns || []).length === 0 && (
              <div style={{ gridColumn: "1/-1", padding: 60, textAlign: "center", color: "#6B7785", fontSize: 14 }}>No campaigns found for this filter.</div>
            )}
            {(campaigns || []).map((c) => (
              <CampaignCard
                key={c._id}
                c={c}
                onDetails={() => navigate(`/campaigns/${c._id}`)}
                onDonate={() => navigate("/login")}
              />
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
