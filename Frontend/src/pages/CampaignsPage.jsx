import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PublicLayout from "../components/layout/PublicLayout.jsx";
import useFetch from "../hooks/useFetch.js";
import { fetchCampaigns } from "../services/campaignService.js";

const CHIPS = ["All", "Flood", "Landslide", "Cyclone", "Drought", "Storm"];
const TYPE_ICONS = { Flood: "flood", Landslide: "landslide", Cyclone: "cyclone", Drought: "water_drop", Storm: "storm" };
const TYPE_SEEDS = { Flood: "flood-relief", Landslide: "landslide-relief", Cyclone: "cyclone-relief", Drought: "drought-relief", Storm: "storm-relief" };
export const campaignImage = (c) => c.coverImage || `https://picsum.photos/seed/${TYPE_SEEDS[c.type] || "relief"}-${c._id}/600/400`;

const fmt = (n) => n >= 1000000 ? `Rs ${(n / 1000000).toFixed(1)}M` : `Rs ${(n / 1000).toFixed(0)}K`;
const urgStyle = (status) =>
  status === "urgent"
    ? { label: "Critical", fg: "#a8482a", bg: "#f7e7df" }
    : { label: "Active",   fg: "#2f6b41", bg: "#e3f0e6" };

function CampaignCard({ c, onDetails, onDonate }) {
  const pct = c.targetAmount > 0 ? Math.round((c.raisedAmount / c.targetAmount) * 100) : 0;
  const urg = urgStyle(c.status);
  const typeIcon = TYPE_ICONS[c.type] || "campaign";
  const daysLeft = Math.max(0, Math.ceil((new Date(c.deadline) - Date.now()) / 86400000));

  return (
    <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 18, overflow: "hidden", boxShadow: "0 1px 2px rgba(31,38,34,.04)", display: "flex", flexDirection: "column" }}>
      <button onClick={onDetails} style={{ all: "unset", cursor: "pointer", display: "block", height: 150, position: "relative", backgroundImage: `url(${campaignImage(c)})`, backgroundSize: "cover", backgroundPosition: "center" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,.05) 40%,rgba(0,0,0,.45) 100%)" }} />
        <div style={{ position: "absolute", top: 13, left: 13, display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,.92)", padding: "5px 11px", borderRadius: 999, fontSize: 12, fontWeight: 600, color: "#2f4a33" }}>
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
        <div style={{ fontSize: 13, color: "#7c857d", marginBottom: 10 }}>by {c.organisation?.orgName || "Organisation"}</div>
        <p style={{ fontSize: 13, lineHeight: 1.55, color: "#5b665d", margin: "0 0 14px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {c.description}
        </p>

        {c.needTypes?.length > 0 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
            {c.needTypes.slice(0, 3).map((n) => (
              <span key={n} style={{ fontSize: 11, fontWeight: 600, color: "#3c5a40", background: "#e6efe6", padding: "3px 9px", borderRadius: 999 }}>{n}</span>
            ))}
          </div>
        )}

        <div style={{ height: 8, background: "#eef1ec", borderRadius: 6, overflow: "hidden", marginTop: "auto" }}>
          <div style={{ width: `${Math.min(pct, 100)}%`, height: "100%", background: "#618764", borderRadius: 6 }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 9, fontSize: 13 }}>
          <span style={{ fontWeight: 600, color: "#2f4a33" }}>{fmt(c.raisedAmount)}</span>
          <span style={{ color: "#7c857d" }}>{pct}% of {fmt(c.targetAmount)}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 7, margin: "14px 0 16px", fontSize: 12.5, color: "#7c857d" }}>
          <span className="ms" style={{ fontSize: 16 }}>group</span>{(c.donorCount || 0).toLocaleString()} donors
          <span style={{ margin: "0 4px" }}>·</span>
          <span className="ms" style={{ fontSize: 16 }}>schedule</span>{daysLeft} days left
        </div>

        <div style={{ display: "flex", gap: 9 }}>
          <button onClick={onDonate} style={{ flex: 1, border: "none", background: "#618764", color: "#fff", borderRadius: 10, padding: 11, font: "600 14px 'Hanken Grotesk'", cursor: "pointer" }}>
            Donate
          </button>
          <button onClick={onDetails} style={{ border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", borderRadius: 10, padding: "11px 14px", font: "600 14px 'Hanken Grotesk'", cursor: "pointer" }}>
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
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase", color: "#618764", marginBottom: 8 }}>Active relief campaigns</div>
          <h1 style={{ fontFamily: "'Newsreader',serif", fontSize: 40, fontWeight: 600, letterSpacing: "-.02em", margin: "0 0 12px", color: "#1f2622" }}>Where help is needed now</h1>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: "#525d54", margin: "0 auto", maxWidth: 560 }}>
            Every campaign below is run by a verified organisation and tracked from your donation to the family it reaches.
          </p>
        </div>

        {/* Filter chips */}
        <div style={{ display: "flex", justifyContent: "center", gap: 9, flexWrap: "wrap", marginBottom: 32 }}>
          {CHIPS.map((chip) => {
            const active = filter === chip;
            return (
              <button key={chip} onClick={() => setFilter(chip)}
                style={{ border: `1px solid ${active ? "#618764" : "#cdd5cd"}`, background: active ? "#618764" : "#fff", color: active ? "#fff" : "#46514a", borderRadius: 999, padding: "8px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>
                {chip}
              </button>
            );
          })}
        </div>

        {loading && <div style={{ padding: 60, textAlign: "center", color: "#8a948b", fontSize: 14 }}>Loading campaigns…</div>}
        {error && <div style={{ maxWidth: 500, margin: "0 auto", padding: 24, background: "#fff7f5", border: "1px solid #f7e7df", borderRadius: 12, color: "#a8482a", fontSize: 14, textAlign: "center" }}>{error}</div>}

        {!loading && !error && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 22, paddingBottom: 40 }}>
            {(campaigns || []).length === 0 && (
              <div style={{ gridColumn: "1/-1", padding: 60, textAlign: "center", color: "#8a948b", fontSize: 14 }}>No campaigns found for this filter.</div>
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
