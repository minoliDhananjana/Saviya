import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import DonateModal from "../../components/DonateModal.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchMyDonations } from "../../services/donationService.js";
import { fetchCampaigns } from "../../services/campaignService.js";
import { campaignImage } from "../../utils/campaignImage.js";

const statusStyle = (s) =>
  s === "Delivered"
    ? { sf: "#146C94", sb: "#E7F1F6", icon: "check_circle" }
    : s === "Confirmed"
    ? { sf: "#2E7D5B", sb: "#E8F3EE", icon: "check_circle" }
    : { sf: "#F28C28", sb: "#FFF1E3", icon: "hourglass_top" };

// Timeline stages for donation tracking
const TIMELINE_STAGES = [
  { label: "Payment\nCompleted", icon: "check_circle", key: "payment" },
  { label: "Organisation\nReceived", icon: "check_circle", key: "org_received" },
  { label: "Relief\nStarted", icon: "check_circle", key: "relief_started" },
  { label: "Supplies\nPurchased", icon: "radio_button_unchecked", key: "supplies" },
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
            background: "#146C94",
            color: "#fff",
            borderRadius: 11,
            padding: "11px 22px",
            font: "600 14.5px 'Hanken Grotesk'",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 8px 20px -8px rgba(20,108,148,.7)",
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
          { icon: "payments", value: `Rs ${totalCash.toLocaleString()}`, label: "Total Donated", sub: `Across ${uniqueCampaigns} campaign${uniqueCampaigns === 1 ? "" : "s"}` },
          { icon: "campaign", value: String(uniqueCampaigns), label: "Campaigns Supported", sub: "Active & completed" },
          { icon: "receipt_long", value: String(receiptCount), label: "Receipts", sub: "Download your receipts" },
          { icon: "favorite", value: String(urgentCount), label: "Urgent Campaigns", sub: "Need your support" },
        ].map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 14, padding: 18 }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, background: "#E7F1F6", display: "grid", placeItems: "center", marginBottom: 12 }}>
              <span className="ms" style={{ fontSize: 20, color: "#146C94" }}>{s.icon}</span>
            </div>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 22, fontWeight: 600, lineHeight: 1.1, marginBottom: 6 }}>
              {s.value}
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#1F2937", marginBottom: 2 }}>{s.label}</div>
            <div style={{ fontSize: 12, color: "#6B7785" }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18, marginBottom: 18 }}>
        {/* Left column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Donation Tracking */}
          <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>Donation Tracking</h3>
              <button onClick={() => navigate("/app/donor/donations")} style={{ fontSize: 13, color: "#146C94", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
                View all →
              </button>
            </div>

            {donationsLoading ? (
              <div style={{ padding: 32, textAlign: "center", color: "#6B7785" }}>Loading donations…</div>
            ) : recentDonations.length === 0 ? (
              <div style={{ padding: 32, textAlign: "center", color: "#6B7785" }}>No donations yet. Start by browsing campaigns!</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {recentDonations.map((donation) => {
                  const { sf, sb, icon } = statusStyle(donation.status);
                  return (
                    <div key={donation._id} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                      <img
                        src={donation.campaign ? campaignImage(donation.campaign) : ""}
                        alt={donation.campaign?.title}
                        style={{ width: 80, height: 80, borderRadius: 10, objectFit: "cover" }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{donation.campaign?.title || "Campaign"}</div>
                        <div style={{ fontSize: 12, color: "#6B7785", marginBottom: 8 }}>
                          Receipt: {donation.receiptNo || "—"} • Rs {(donation.amount || 0).toLocaleString()}
                        </div>
                        {/* Timeline */}
                        <div style={{ display: "flex", gap: 8, justifyContent: "space-between" }}>
                          {TIMELINE_STAGES.map((stage, idx) => (
                            <div key={stage.key} style={{ flex: 1, textAlign: "center", fontSize: 11 }}>
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 4 }}>
                                {idx > 0 && <div style={{ width: "100%", height: 1, background: "#D8E0E7", marginRight: 4 }} />}
                                <span className="ms" style={{ fontSize: 14, color: idx <= 2 ? "#146C94" : "#D8E0E7" }}>{stage.icon}</span>
                              </div>
                              <div style={{ fontSize: 11, color: "#526273", lineHeight: 1.2 }}>{stage.label}</div>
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
          <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>Recent Donations</h3>
              <button onClick={() => navigate("/app/donor/donations")} style={{ fontSize: 13, color: "#146C94", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
                View all →
              </button>
            </div>

            {recentDonations.length === 0 ? (
              <div style={{ padding: 20, textAlign: "center", color: "#6B7785", fontSize: 13 }}>No donations yet</div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1.2fr 1fr 0.8fr", gap: 12, fontSize: 12, color: "#526273" }}>
                <div style={{ fontWeight: 600, paddingBottom: 10, borderBottom: "1px solid #F4F7F9" }}>Campaign</div>
                <div style={{ fontWeight: 600, paddingBottom: 10, borderBottom: "1px solid #F4F7F9" }}>Amount</div>
                <div style={{ fontWeight: 600, paddingBottom: 10, borderBottom: "1px solid #F4F7F9" }}>Date</div>
                <div style={{ fontWeight: 600, paddingBottom: 10, borderBottom: "1px solid #F4F7F9" }}>Status</div>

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

        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Campaign Progress */}
          <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>Campaign Progress</h3>
              <button onClick={() => navigate("/app/donor/campaigns")} style={{ fontSize: 13, color: "#146C94", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
                View all →
              </button>
            </div>

            {campaignsLoading ? (
              <div style={{ padding: 20, textAlign: "center", color: "#6B7785" }}>Loading…</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {(campaigns || []).slice(0, 2).map((campaign) => {
                  const progress = campaign.targetAmount ? (campaign.raisedAmount / campaign.targetAmount) * 100 : 0;
                  return (
                    <div key={campaign._id}>
                      <img
                        src={campaignImage(campaign)}
                        alt={campaign.title}
                        style={{ width: "100%", height: 120, borderRadius: 10, objectFit: "cover", marginBottom: 10 }}
                      />
                      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>{campaign.title}</div>
                      <div style={{ height: 8, background: "#F4F7F9", borderRadius: 4, overflow: "hidden", marginBottom: 8 }}>
                        <div style={{ height: "100%", width: `${Math.min(progress, 100)}%`, background: "#146C94", borderRadius: 4 }} />
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#526273" }}>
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
          <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>Emergency Alerts</h3>
              <button onClick={() => navigate("/app/donor/campaigns")} style={{ fontSize: 13, color: "#146C94", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
                View all →
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {urgentCampaigns.map((campaign) => (
                <div key={campaign._id} style={{ background: "#fff", border: "1px solid #FBE9E9", borderRadius: 11, padding: 12 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <div style={{ width: 38, height: 38, borderRadius: 8, background: "#FBE9E9", display: "grid", placeItems: "center", flexShrink: 0 }}>
                      <span className="ms" style={{ fontSize: 18, color: "#C62828" }}>warning</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{campaign.title}</div>
                      <div style={{ fontSize: 11, color: "#6B7785", marginBottom: 8 }}>Medicine needed urgently</div>
                      <button
                        onClick={() => setDonateFor(campaign)}
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          border: "none",
                          background: "#FBE9E9",
                          color: "#C62828",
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
          <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22 }}>
            <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: "0 0 16px" }}>Your Impact</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { icon: "campaign", value: String(uniqueCampaigns), label: "Campaigns supported" },
                { icon: "receipt_long", value: String(receiptCount), label: "Donations made" },
                { icon: "favorite", value: `Rs ${totalCash.toLocaleString()}`, label: "Total funded" },
                { icon: "local_fire_department", value: String(urgentCount), label: "Urgent campaigns" },
              ].map((item) => (
                <div key={item.label} style={{ textAlign: "center", padding: "12px 0" }}>
                  <span className="ms" style={{ fontSize: 24, color: "#146C94", display: "block", marginBottom: 6 }}>
                    {item.icon}
                  </span>
                  <div style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600 }}>{item.value}</div>
                  <div style={{ fontSize: 11, color: "#6B7785", marginTop: 2 }}>{item.label}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, padding: "12px", background: "#E7F1F6", borderRadius: 8, textAlign: "center", fontSize: 12, color: "#0A2947", fontWeight: 600 }}>
              ✓ Every donation counts! Your support brings hope and relief.
            </div>
          </div>
        </div>
      </div>

      {/* Recommended for You */}
      <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>Recommended for You</h3>
          <button onClick={() => navigate("/app/donor/campaigns")} style={{ fontSize: 13, color: "#146C94", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
            View all →
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
          {recommendedCampaigns.map((campaign) => {
            const progress = campaign.targetAmount ? (campaign.raisedAmount / campaign.targetAmount) * 100 : 0;
            return (
              <div key={campaign._id} style={{ border: "1px solid #F4F7F9", borderRadius: 12, overflow: "hidden" }}>
                <img
                  src={campaignImage(campaign)}
                  alt={campaign.title}
                  style={{ width: "100%", height: 120, objectFit: "cover" }}
                />
                <div style={{ padding: 14 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8, lineHeight: 1.3 }}>{campaign.title}</div>
                  <div style={{ height: 6, background: "#F4F7F9", borderRadius: 3, marginBottom: 8, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${Math.min(progress, 100)}%`, background: "#146C94" }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#6B7785", marginBottom: 12 }}>
                    <span>Rs {((campaign.targetAmount || 0) - (campaign.raisedAmount || 0)).toLocaleString()} left</span>
                  </div>
                  <button
                    onClick={() => setDonateFor(campaign)}
                    style={{
                      width: "100%",
                      border: "none",
                      background: "#146C94",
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
