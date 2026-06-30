import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import DonateModal from "../../components/DonateModal.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchMyDonations } from "../../services/donationService.js";
import { fetchCampaigns } from "../../services/campaignService.js";

const statusStyle = (s) =>
  s === "Delivered"
    ? { sf: "#2f5a6b", sb: "#e2eef2" }
    : s === "Confirmed"
    ? { sf: "#2f6b41", sb: "#e3f0e6" }
    : { sf: "#9a7423", sb: "#f4ecd6" };

export default function DonorDashboard() {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const [donate, setDonate] = useState(null);
  const firstName = user?.name?.split(" ")[0] || "there";

  const { data: donations } = useFetch(fetchMyDonations);
  const { data: campaigns } = useFetch(() => fetchCampaigns(null));

  const totalCash = (donations || []).filter((d) => d.type === "Cash").reduce((s, d) => s + (d.amount || 0), 0);
  const recent    = (donations || []).slice(0, 4);
  const urgentCampaign = (campaigns || []).find((c) => c.status === "urgent") || (campaigns || [])[0];

  return (
    <PortalLayout
      title={`Welcome back, ${firstName}`}
      subtitle="Thank you for supporting relief across Sri Lanka."
      actions={
        <button onClick={() => navigate("/app/donor/campaigns")}
          style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 11, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 6px 16px -6px rgba(97,135,100,.7)" }}>
          <span className="ms" style={{ fontSize: 19 }}>add</span>New donation
        </button>
      }
    >
      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginBottom: 24 }}>
        {[
          { icon: "payments",     value: `Rs ${totalCash.toLocaleString()}`,                   label: "Total donated",    sub: "Cash donations" },
          { icon: "campaign",     value: String(new Set((donations||[]).map((d)=>d.campaign?._id)).size), label: "Campaigns",  sub: "Supported" },
          { icon: "receipt_long", value: String((donations||[]).length),                        label: "Receipts",         sub: "Downloadable PDFs" },
          { icon: "favorite",     value: String((campaigns||[]).filter((c)=>c.status==="urgent").length), label: "Urgent now",sub: "Need your help" },
        ].map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20 }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, background: "#e6efe6", display: "grid", placeItems: "center", marginBottom: 14 }}>
              <span className="ms" style={{ fontSize: 22, color: "#3c5a40" }}>{s.icon}</span>
            </div>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 27, fontWeight: 600, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#46514a", fontWeight: 600, marginTop: 6 }}>{s.label}</div>
            <div style={{ fontSize: 12, color: "#8a948b", marginTop: 2 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18 }}>
        {/* Recent donations */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 19, fontWeight: 600, margin: 0 }}>Recent donations</h3>
            <button onClick={() => navigate("/app/donor/donations")} style={{ fontSize: 13, color: "#618764", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>View all</button>
          </div>
          {recent.length === 0 && (
            <div style={{ padding: 24, textAlign: "center", color: "#8a948b", fontSize: 13.5 }}>No donations yet.</div>
          )}
          {recent.map((d) => {
            const { sf, sb } = statusStyle(d.status);
            return (
              <div key={d._id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0", borderTop: "1px solid #eef1ec" }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: "#eef1ec", display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <span className="ms" style={{ fontSize: 19, color: "#618764" }}>favorite</span>
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.campaign?.title || "Campaign"}</div>
                  <div style={{ fontSize: 12.5, color: "#8a948b" }}>{new Date(d.createdAt).toLocaleDateString("en-LK")} · {d.type}</div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{d.type === "Cash" ? `Rs ${(d.amount||0).toLocaleString()}` : "In-kind"}</div>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: sf, background: sb, padding: "2px 8px", borderRadius: 999, display: "inline-block", marginTop: 3 }}>{d.status}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Urgent campaign promo */}
        <div style={{ background: "linear-gradient(150deg,#2f4a33,#4a6b50)", borderRadius: 16, padding: 24, color: "#fff", display: "flex", flexDirection: "column" }}>
          <span className="ms" style={{ fontSize: 30, color: "#bcd9bf" }}>campaign</span>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 21, fontWeight: 600, margin: "14px 0 8px" }}>
            {urgentCampaign ? urgentCampaign.title : "An urgent campaign needs you"}
          </h3>
          <p style={{ fontSize: 13.5, lineHeight: 1.55, color: "#d7e3d6", margin: "0 0 18px" }}>
            {urgentCampaign
              ? `${urgentCampaign.location} · ${urgentCampaign.district}`
              : "Browse active campaigns and make your next gift."}
          </p>
          <button onClick={() => urgentCampaign ? setDonate(urgentCampaign) : navigate("/app/donor/campaigns")}
            style={{ marginTop: "auto", border: "none", background: "#fff", color: "#2f4a33", borderRadius: 10, padding: 11, font: "600 14px 'Hanken Grotesk'", cursor: "pointer" }}>
            {urgentCampaign ? "Donate now" : "Browse campaigns"}
          </button>
        </div>
      </div>

      {donate && <DonateModal campaign={donate} onClose={() => setDonate(null)} />}
    </PortalLayout>
  );
}
