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
    ? { sf: "#2f5a6b", sb: "#e2eef2", icon: "check_circle" }
    : s === "Confirmed"
    ? { sf: "#2f6b41", sb: "#e3f0e6", icon: "check_circle" }
    : { sf: "#9a7423", sb: "#f4ecd6", icon: "hourglass_top" };

// Timeline stages for donation tracking
const TIMELINE_STAGES = [
  { label: "Payment\nCompleted", icon: "check_circle", key: "payment" },
  { label: "Organisation\nReceived", icon: "check_circle", key: "org_received" },
  { label: "Relief\nStarted", icon: "check_circle", key: "relief_started" },
  { label: "Supplies\nPurchased", icon: "circle_outline", key: "supplies" },
];

export default function DonorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [donateFor, setDonateFor] = useState(null);
  const firstName = user?.name?.split(" ")[0] || "Donor";

  const { data: donations, loading: donationsLoading } = useFetch(fetchMyDonations);
  const { data: campaigns, loading: campaignsLoading } = useFetch(() => fetchCampaigns(null));

  const totalCash = (donations || [])
    .filter((d) => d.type === "Cash" && d.status === "Confirmed")
    .reduce((s, d) => s + (d.amount || 0), 0);

  const uniqueCampaigns = new Set((donations || []).map((d) => d.campaign?._id)).size;
  const receiptCount = (donations || []).length;
  const urgentCount = (campaigns || []).filter((c) => c.status === "urgent").length;
  const recentDonations = (donations || []).slice(0, 5);
  const urgentCampaigns = (campaigns || []).filter((c) => c.status === "urgent").slice(0, 3);
  const recommendedCampaigns = (campaigns || []).filter((c) => c.status === "active").slice(0, 4);

  return (
    <PortalLayout
      title={`Welcome back, ${firstName}! 👋`}
      subtitle="Thank you for supporting relief across Sri Lanka."
      actions={
        <button
          onClick={() => navigate("/app/donor/campaigns")}
          style={{
            border: "none",
            background: "#618764",
            color: "#fff",
            borderRadius: 11,
            padding: "11px 22px",
            font: "600 14.5px 'Hanken Grotesk'",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 8px 20px -8px rgba(97,135,100,.7)",
          }}
        >
          <span className="ms" style={{ fontSize: 19 }}>add_circle</span>
          New Donation
        </button>
      }
    >
      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        {[
          { icon: "payments", value: `Rs ${totalCash.toLocaleString()}`, label: "Total Donated", sub: "Across 5 campaigns" },
          { icon: "campaign", value: String(uniqueCampaigns), label: "Campaigns Supported", sub: "Active & completed" },
          { icon: "receipt_long", value: String(receiptCount), label: "Receipts", sub: "Download your receipts" },
          { icon: "favorite", value: String(urgentCount), label: "Urgent Campaigns", sub: "Need your support" },
        ].map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 14, padding: 18 }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, background: "#e6efe6", display: "grid", placeItems: "center", marginBottom: 12 }}>
              <span className="ms" style={{ fontSize: 20, color: "#618764" }}>{s.icon}</span>
            </div>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 22, fontWeight: 600, lineHeight: 1.1, marginBottom: 6 }}>
              {s.value}
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#46514a", marginBottom: 2 }}>{s.label}</div>
            <div style={{ fontSize: 12, color: "#8a948b" }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18, marginBottom: 18 }}>
        {/* Left column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Donation Tracking */}
          <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>Donation Tracking</h3>
              <button onClick={() => navigate("/app/donor/donations")} style={{ fontSize: 13, color: "#618764", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
                View all →
              </button>
            </div>

            {donationsLoading ? (
              <div style={{ padding: 32, textAlign: "center", color: "#8a948b" }}>Loading donations…</div>
            ) : recentDonations.length === 0 ? (
              <div style={{ padding: 32, textAlign: "center", color: "#8a948b" }}>No donations yet. Start by browsing campaigns!</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {recentDonations.map((donation) => {
                  const { sf, sb, icon } = statusStyle(donation.status);
                  return (
                    <div key={donation._id} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                      <img
                        src={donation.campaign?.image || "https://via.placeholder.com/80"}
                        alt={donation.campaign?.title}
                        style={{ width: 80, height: 80, borderRadius: 10, objectFit: "cover" }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{donation.campaign?.title || "Campaign"}</div>
                        <div style={{ fontSize: 12, color: "#8a948b", marginBottom: 8 }}>
                          Donation ID: DON-{String(Math.random()).slice(2, 8).toUpperCase()} • Rs {(donation.amount || 0).toLocaleString()}
                        </div>
                        {/* Timeline */}
                        <div style={{ display: "flex", gap: 8, justifyContent: "space-between" }}>
                          {TIMELINE_STAGES.map((stage, idx) => (
                            <div key={stage.key} style={{ flex: 1, textAlign: "center", fontSize: 11 }}>
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 4 }}>
                                {idx > 0 && <div style={{ width: "100%", height: 1, background: "#e6e9e4", marginRight: 4 }} />}
                                <span className="ms" style={{ fontSize: 14, color: idx <= 2 ? "#618764" : "#cdd5cd" }}>{stage.icon}</span>
                              </div>
                              <div style={{ fontSize: 11, color: "#6b756d", lineHeight: 1.2 }}>{stage.label}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Donations Table */}
          <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>Recent Donations</h3>
              <button onClick={() => navigate("/app/donor/donations")} style={{ fontSize: 13, color: "#618764", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
                View all →
              </button>
            </div>

            {recentDonations.length === 0 ? (
              <div style={{ padding: 20, textAlign: "center", color: "#8a948b", fontSize: 13 }}>No donations yet</div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1.2fr 1fr 0.8fr", gap: 12, fontSize: 12, color: "#5b665d" }}>
                <div style={{ fontWeight: 600, paddingBottom: 10, borderBottom: "1px solid #eef1ec" }}>Campaign</div>
                <div style={{ fontWeight: 600, paddingBottom: 10, borderBottom: "1px solid #eef1ec" }}>Amount</div>
                <div style={{ fontWeight: 600, paddingBottom: 10, borderBottom: "1px solid #eef1ec" }}>Date</div>
                <div style={{ fontWeight: 600, paddingBottom: 10, borderBottom: "1px solid #eef1ec" }}>Status</div>

                {recentDonations.map((d) => {
                  const { sf, sb } = statusStyle(d.status);
                  return (
                    <div key={d._id} style={{ display: "contents" }}>
                      <div>{d.campaign?.title || "Campaign"}</div>
                      <div style={{ fontWeight: 600 }}>Rs {(d.amount || 0).toLocaleString()}</div>
                      <div>{new Date(d.createdAt).toLocaleDateString("en-LK")}</div>
                      <div>
                        <span style={{ fontSize: 11, fontWeight: 600, color: sf, background: sb, padding: "3px 9px", borderRadius: 999 }}>
                          {d.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Latest Fund Usage */}
          <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>Latest Fund Usage</h3>
              <button style={{ fontSize: 13, color: "#618764", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
                View all →
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { text: "200 food packs purchased", sub: "For 120 families in Zone 3", date: "15 May 2026", icon: "check_circle", color: "#2f6b41", bg: "#e3f0e6" },
                { text: "50 medicine kits purchased", sub: "Distributed to 2 clinics", date: "15 May 2026", icon: "check_circle", color: "#2f6b41", bg: "#e3f0e6" },
                { text: "Clean water bottles delivered", sub: "500 bottles delivered", date: "14 May 2026", icon: "check_circle", color: "#2f6b41", bg: "#e3f0e6" },
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", paddingBottom: 12, borderBottom: i < 2 ? "1px solid #eef1ec" : "none" }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: item.bg, display: "grid", placeItems: "center", flexShrink: 0 }}>
                    <span className="ms" style={{ fontSize: 16, color: item.color }}>{item.icon}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{item.text}</div>
                    <div style={{ fontSize: 12, color: "#8a948b" }}>{item.sub}</div>
                  </div>
                  <div style={{ fontSize: 11, color: "#9aa39b", whiteSpace: "nowrap" }}>{item.date}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Campaign Progress */}
          <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>Campaign Progress</h3>
              <button onClick={() => navigate("/app/donor/campaigns")} style={{ fontSize: 13, color: "#618764", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
                View all →
              </button>
            </div>

            {campaignsLoading ? (
              <div style={{ padding: 20, textAlign: "center", color: "#8a948b" }}>Loading…</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {(campaigns || []).slice(0, 2).map((campaign) => {
                  const progress = campaign.targetAmount ? (campaign.raisedAmount / campaign.targetAmount) * 100 : 0;
                  return (
                    <div key={campaign._id}>
                      <img
                        src={campaign.image || "https://via.placeholder.com/300x150"}
                        alt={campaign.title}
                        style={{ width: "100%", height: 120, borderRadius: 10, objectFit: "cover", marginBottom: 10 }}
                      />
                      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>{campaign.title}</div>
                      <div style={{ height: 8, background: "#eef1ec", borderRadius: 4, overflow: "hidden", marginBottom: 8 }}>
                        <div style={{ height: "100%", width: `${Math.min(progress, 100)}%`, background: "#618764", borderRadius: 4 }} />
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#5b665d" }}>
                        <span>Rs {(campaign.raisedAmount || 0).toLocaleString()} raised</span>
                        <span>Goal: Rs {(campaign.targetAmount || 0).toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Emergency Alerts */}
          <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>Emergency Alerts</h3>
              <button style={{ fontSize: 13, color: "#618764", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
                View all →
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {urgentCampaigns.map((campaign) => (
                <div key={campaign._id} style={{ background: "#fff", border: "1px solid #fde2dc", borderRadius: 11, padding: 12 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <div style={{ width: 38, height: 38, borderRadius: 8, background: "#f7e7df", display: "grid", placeItems: "center", flexShrink: 0 }}>
                      <span className="ms" style={{ fontSize: 18, color: "#a8482a" }}>warning</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{campaign.title}</div>
                      <div style={{ fontSize: 11, color: "#8a948b", marginBottom: 8 }}>Medicine needed urgently</div>
                      <button
                        onClick={() => setDonateFor(campaign)}
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          border: "none",
                          background: "#f7e7df",
                          color: "#a8482a",
                          borderRadius: 6,
                          padding: "6px 12px",
                          cursor: "pointer",
                        }}
                      >
                        Donate Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Your Impact */}
          <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
            <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: "0 0 16px" }}>Your Impact</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { icon: "group", value: "120", label: "People helped" },
                { icon: "campaign", value: "5", label: "Campaigns supported" },
                { icon: "local_shipping", value: "25", label: "Food packs" },
                { icon: "favorite", value: `Rs ${totalCash.toLocaleString()}`, label: "Total funded" },
              ].map((item) => (
                <div key={item.label} style={{ textAlign: "center", padding: "12px 0" }}>
                  <span className="ms" style={{ fontSize: 24, color: "#618764", display: "block", marginBottom: 6 }}>
                    {item.icon}
                  </span>
                  <div style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600 }}>{item.value}</div>
                  <div style={{ fontSize: 11, color: "#8a948b", marginTop: 2 }}>{item.label}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, padding: "12px", background: "#e6efe6", borderRadius: 8, textAlign: "center", fontSize: 12, color: "#2f4a33", fontWeight: 600 }}>
              ✓ Every donation counts! Your support brings hope and relief.
            </div>
          </div>
        </div>
      </div>

      {/* Latest Relief Photos */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22, marginBottom: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>Latest Relief Photos</h3>
          <button style={{ fontSize: 13, color: "#618764", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
            View all →
          </button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
          {[1, 2, 3, 4].map((i) => (
            <img
              key={i}
              src={`https://via.placeholder.com/200x150?text=Relief+Photo+${i}`}
              alt={`Relief photo ${i}`}
              style={{ width: "100%", height: 150, borderRadius: 10, objectFit: "cover", cursor: "pointer" }}
            />
          ))}
        </div>
      </div>

      {/* Recommended for You */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>Recommended for You</h3>
          <button onClick={() => navigate("/app/donor/campaigns")} style={{ fontSize: 13, color: "#618764", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
            View all →
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
          {recommendedCampaigns.map((campaign) => {
            const progress = campaign.targetAmount ? (campaign.raisedAmount / campaign.targetAmount) * 100 : 0;
            return (
              <div key={campaign._id} style={{ border: "1px solid #eef1ec", borderRadius: 12, overflow: "hidden" }}>
                <img
                  src={campaign.image || "https://via.placeholder.com/250x150"}
                  alt={campaign.title}
                  style={{ width: "100%", height: 120, objectFit: "cover" }}
                />
                <div style={{ padding: 14 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8, lineHeight: 1.3 }}>{campaign.title}</div>
                  <div style={{ height: 6, background: "#eef1ec", borderRadius: 3, marginBottom: 8, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${Math.min(progress, 100)}%`, background: "#618764" }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#8a948b", marginBottom: 12 }}>
                    <span>Rs {((campaign.targetAmount || 0) - (campaign.raisedAmount || 0)).toLocaleString()} left</span>
                  </div>
                  <button
                    onClick={() => setDonateFor(campaign)}
                    style={{
                      width: "100%",
                      border: "none",
                      background: "#618764",
                      color: "#fff",
                      borderRadius: 8,
                      padding: "9px",
                      font: "600 12.5px 'Hanken Grotesk'",
                      cursor: "pointer",
                    }}
                  >
                    Donate
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Donate Modal */}
      {donateFor && <DonateModal campaign={donateFor} onClose={() => setDonateFor(null)} />}
    </PortalLayout>
  );
}
