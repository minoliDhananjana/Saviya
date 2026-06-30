import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import DonateModal from "../../components/DonateModal.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchCampaign } from "../../services/campaignService.js";

const TYPE_TINTS = {
  Flood:     "linear-gradient(135deg,#39606b,#6c9aa0)",
  Landslide: "linear-gradient(135deg,#6f6147,#a89377)",
  Cyclone:   "linear-gradient(135deg,#4d5a72,#8893ad)",
  Drought:   "linear-gradient(135deg,#8a7c4d,#bfae77)",
  Storm:     "linear-gradient(135deg,#4a5a72,#7a8aad)",
};
const TYPE_ICONS = { Flood: "flood", Landslide: "landslide", Cyclone: "cyclone", Drought: "water_drop", Storm: "storm" };
const fmt = (n) => n >= 1000000 ? `Rs ${(n / 1000000).toFixed(1)}M` : `Rs ${(n / 1000).toFixed(0)}K`;

export default function CampaignDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const [donate, setDonate] = useState(false);

  const { data: c, loading, error } = useFetch(() => fetchCampaign(id), [id]);

  if (loading) return (
    <PortalLayout>
      <div style={{ padding: 60, textAlign: "center", color: "#8a948b" }}>Loading campaign…</div>
    </PortalLayout>
  );
  if (error || !c) return (
    <PortalLayout>
      <div style={{ padding: 24, color: "#a8482a" }}>{error || "Campaign not found"}</div>
    </PortalLayout>
  );

  const pct = c.targetAmount > 0 ? Math.round((c.raisedAmount / c.targetAmount) * 100) : 0;
  const tint = TYPE_TINTS[c.type] || TYPE_TINTS.Flood;
  const typeIcon = TYPE_ICONS[c.type] || "campaign";
  const daysLeft = Math.max(0, Math.ceil((new Date(c.deadline) - Date.now()) / 86400000));
  const orgName  = c.organisation?.orgName || "Organisation";

  return (
    <PortalLayout>
      <button onClick={() => navigate("/app/donor/campaigns")}
        style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#618764", fontSize: 13.5, fontWeight: 600, cursor: "pointer", marginBottom: 16, background: "none", border: "none" }}>
        <span className="ms" style={{ fontSize: 18 }}>arrow_back</span>Back to campaigns
      </button>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 22, alignItems: "start" }}>
        {/* Left col */}
        <div>
          {/* Hero */}
          <div style={{ height: 240, borderRadius: 18, background: tint, position: "relative", overflow: "hidden", marginBottom: 18 }}>
            <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(125deg,rgba(255,255,255,.05) 0 2px,transparent 2px 26px)" }} />
            <div style={{ position: "absolute", top: 14, left: 14, display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,.92)", padding: "5px 12px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, color: "#2f4a33" }}>
              <span className="ms" style={{ fontSize: 15 }}>{typeIcon}</span>{c.type}
            </div>
            <div style={{ position: "absolute", bottom: 14, left: 16, color: "#fff" }}>
              <div style={{ fontSize: 12.5, opacity: .9, marginBottom: 2 }}>{c.location}</div>
              <h1 style={{ fontFamily: "'Newsreader',serif", fontSize: 28, fontWeight: 600, margin: 0 }}>{c.title}</h1>
            </div>
          </div>

          {/* About */}
          <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22, marginBottom: 18 }}>
            <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 8px" }}>About this campaign</h3>
            <p style={{ fontSize: 14.5, lineHeight: 1.65, color: "#525d54", margin: 0 }}>{c.description}</p>
          </div>

          {/* Campaign stages */}
          {c.trackingStages?.length > 0 && (
            <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22, marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <span className="ms" style={{ fontSize: 20, color: "#618764" }}>account_tree</span>
                <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: 0 }}>Campaign progress</h3>
              </div>
              {c.trackingStages.map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 14 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div style={{ width: 34, height: 34, borderRadius: "50%", background: s.done ? "#e3f0e6" : "#eef1ec", display: "grid", placeItems: "center", flexShrink: 0 }}>
                      <span className="ms" style={{ fontSize: 18, color: s.done ? "#2f6b41" : "#9aa39b" }}>{s.done ? "check_circle" : "radio_button_unchecked"}</span>
                    </div>
                    {i < c.trackingStages.length - 1 && <div style={{ width: 2, flex: 1, background: "#e6e9e4", minHeight: 14 }} />}
                  </div>
                  <div style={{ paddingBottom: 18 }}>
                    <span style={{ fontWeight: 600, fontSize: 14.5 }}>{s.label}</span>
                    {s.date && <span style={{ fontSize: 11.5, color: "#9aa39b", marginLeft: 10 }}>{s.date}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Fund usage */}
          {c.fundUsage?.length > 0 && (
            <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22, marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <span className="ms" style={{ fontSize: 20, color: "#618764" }}>inventory</span>
                <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: 0 }}>Fund usage log</h3>
              </div>
              {c.fundUsage.map((f, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0", borderTop: "1px solid #eef1ec" }}>
                  <span className="ms" style={{ fontSize: 20, color: "#618764" }}>check_circle</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: 14 }}>{f.text}</div>
                    <div style={{ fontSize: 12, color: "#9aa39b" }}>{f.zone} · {new Date(f.date).toLocaleDateString("en-LK")}</div>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13.5, color: "#2f4a33" }}>Rs {(f.amount || 0).toLocaleString()}</div>
                </div>
              ))}
            </div>
          )}

          {/* Need types */}
          {c.needTypes?.length > 0 && (
            <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 14px" }}>Needs</h3>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {c.needTypes.map((n) => (
                  <span key={n} style={{ fontSize: 12.5, fontWeight: 600, color: "#3c5a40", background: "#e6efe6", padding: "5px 12px", borderRadius: 999 }}>{n}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Donate rail */}
        <div style={{ position: "sticky", top: 84, background: "#fff", border: "1px solid #e6e9e4", borderRadius: 18, padding: 22, boxShadow: "0 12px 30px -18px rgba(31,38,34,.2)" }}>
          <div style={{ fontFamily: "'Newsreader',serif", fontSize: 28, fontWeight: 600, color: "#2f4a33" }}>{fmt(c.raisedAmount)}</div>
          <div style={{ fontSize: 13, color: "#7c857d", margin: "2px 0 14px" }}>raised of {fmt(c.targetAmount)} goal</div>
          <div style={{ height: 10, background: "#eef1ec", borderRadius: 6, overflow: "hidden" }}>
            <div style={{ width: `${Math.min(pct, 100)}%`, height: "100%", background: "#618764", borderRadius: 6 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12.5, color: "#7c857d" }}>
            <span>{pct}% funded</span><span>{daysLeft} days left</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, margin: "18px 0" }}>
            <div style={{ background: "#f6f7f4", borderRadius: 11, padding: 13 }}>
              <div style={{ fontFamily: "'Newsreader',serif", fontSize: 20, fontWeight: 600 }}>{c.donorCount.toLocaleString()}</div>
              <div style={{ fontSize: 11.5, color: "#7c857d" }}>donors</div>
            </div>
            <div style={{ background: "#f6f7f4", borderRadius: 11, padding: 13 }}>
              <div style={{ fontFamily: "'Newsreader',serif", fontSize: 14, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{orgName}</div>
              <div style={{ fontSize: 11.5, color: "#7c857d" }}>organisation</div>
            </div>
          </div>
          <button onClick={() => setDonate(true)}
            style={{ width: "100%", border: "none", background: "#618764", color: "#fff", borderRadius: 12, padding: 15, font: "600 16px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 10px 24px -10px rgba(97,135,100,.7)" }}>
            <span className="ms" style={{ fontSize: 20 }}>favorite</span>Donate now
          </button>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 12, fontSize: 11.5, color: "#8a948b" }}>
            <span className="ms" style={{ fontSize: 15 }}>verified</span>
            {c.organisation?.isVerified ? "Verified org" : "Pending verification"} · Stripe &amp; PayPal secured
          </div>
        </div>
      </div>

      {donate && <DonateModal campaign={c} onClose={() => setDonate(false)} />}
    </PortalLayout>
  );
}
