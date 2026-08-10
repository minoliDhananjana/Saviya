import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext.jsx";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchOrgCampaigns } from "../../services/campaignService.js";
import { fetchOrgShortages } from "../../services/shortageService.js";
import { updateBankDetails, updateOrgLocation } from "../../services/organisationService.js";

function fmt(n) {
  if (n >= 1000000) return `Rs ${(n / 1000000).toFixed(1)}M`;
  return `Rs ${(n / 1000).toFixed(0)}k`;
}

const statusStyle = (s) =>
  s === "active"  ? { label: "Active",  fg: "#2f6b41", bg: "#e3f0e6" }
  : s === "urgent" ? { label: "Urgent",  fg: "#a8482a", bg: "#f7e7df" }
  : s === "pending"? { label: "Pending", fg: "#9a7423", bg: "#f4ecd6" }
  :                  { label: "Closed",  fg: "#5b665d", bg: "#eef1ec" };

const priorityStyle = (have, need) => {
  const pct = have / need;
  if (pct < 0.35) return { fg: "#a8482a", bg: "#f7e7df" };
  if (pct < 0.6)  return { fg: "#9a7423", bg: "#f4ecd6" };
  return { fg: "#2f6b41", bg: "#e3f0e6" };
};

export default function OrgDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [urgentSent, setUrgentSent] = useState(false);
  const orgName = user?.orgName || "Organisation";

  const { data: campaigns } = useFetch(fetchOrgCampaigns);
  const { data: shortages } = useFetch(fetchOrgShortages);

  const totalRaised   = (campaigns || []).reduce((s, c) => s + (c.raisedAmount || 0), 0);
  const activeCamps   = (campaigns || []).filter((c) => c.status === "active" || c.status === "urgent").length;
  const pendingCamps  = (campaigns || []).filter((c) => c.status === "pending").length;
  const totalDonors   = (campaigns || []).reduce((s, c) => s + (c.donorCount || 0), 0);
  const openShortages = (shortages || []).length;
  const criticalShort = (shortages || []).filter((s) => s.haveQuantity / s.needQuantity < 0.35).length;

  const ORG_STATS = [
    { icon: "payments",    value: fmt(totalRaised), label: "Funds received",   sub: "Across all campaigns" },
    { icon: "campaign",    value: String(activeCamps), label: "Active campaigns", sub: `${pendingCamps} pending approval` },
    { icon: "favorite",    value: String(totalDonors), label: "Total donors",     sub: "All campaigns" },
    { icon: "inventory_2", value: String(openShortages), label: "Open shortages", sub: `${criticalShort} critical` },
  ];

  return (
    <PortalLayout
      title={`${orgName} · Operations`}
      subtitle={
        <span style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 14.5, color: "#6b756d" }}>
          <span className="ms" style={{ fontSize: 17, color: "#2f6b41" }}>verified</span>
          {user?.isVerified ? "Verified organisation" : "Pending verification"} · Reg. {user?.registrationNo || "—"}
        </span>
      }
      actions={
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => setUrgentSent(true)}
            style={{ border: "1px solid #e0c4b6", background: urgentSent ? "#f7e7df" : "#f9efe9", color: "#a8482a", borderRadius: 11, padding: "12px 18px", font: "600 14px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
            <span className="ms" style={{ fontSize: 18 }}>priority_high</span>
            {urgentSent ? "Request sent!" : "Post urgent request"}
          </button>
          <button onClick={() => navigate("/app/org/create")}
            style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 11, padding: "12px 18px", font: "600 14px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
            <span className="ms" style={{ fontSize: 18 }}>add</span>New campaign
          </button>
        </div>
      }
    >
      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginBottom: 18 }}>
        {ORG_STATS.map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 20 }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, background: "#e6efe6", display: "grid", placeItems: "center", marginBottom: 14 }}>
              <span className="ms" style={{ fontSize: 22, color: "#3c5a40" }}>{s.icon}</span>
            </div>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 25, fontWeight: 600, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#46514a", fontWeight: 600, marginTop: 6 }}>{s.label}</div>
            <div style={{ fontSize: 12, color: "#8a948b", marginTop: 2 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18 }}>
        {/* Active campaigns */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: 0 }}>Active campaigns</h3>
            <button onClick={() => navigate("/app/org/campaigns")} style={{ background: "none", border: "none", fontSize: 13, color: "#618764", fontWeight: 600, cursor: "pointer" }}>Manage</button>
          </div>
          {(campaigns || []).length === 0 && <div style={{ padding: 16, color: "#8a948b", fontSize: 13.5 }}>No campaigns yet.</div>}
          {(campaigns || []).slice(0, 4).map((c) => {
            const pct  = c.targetAmount > 0 ? Math.round((c.raisedAmount / c.targetAmount) * 100) : 0;
            const { label, fg, bg } = statusStyle(c.status);
            return (
              <div key={c._id} style={{ padding: "13px 0", borderTop: "1px solid #eef1ec" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span style={{ fontWeight: 600, fontSize: 14.5 }}>{c.title}</span>
                  <span style={{ marginLeft: "auto", fontSize: 11.5, fontWeight: 600, color: fg, background: bg, padding: "3px 9px", borderRadius: 999 }}>{label}</span>
                </div>
                <div style={{ height: 7, background: "#eef1ec", borderRadius: 6, overflow: "hidden" }}>
                  <div style={{ width: `${Math.min(pct, 100)}%`, height: "100%", background: "#618764", borderRadius: 6 }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 12.5, color: "#7c857d" }}>
                  <span style={{ fontWeight: 600, color: "#2f4a33" }}>{fmt(c.raisedAmount)}</span>
                  <span>{pct}% of {fmt(c.targetAmount)}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Critical shortages */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 14px" }}>Critical shortages</h3>
          {(shortages || []).length === 0 && <div style={{ padding: 8, color: "#8a948b", fontSize: 13.5 }}>No shortages logged.</div>}
          {(shortages || []).slice(0, 5).map((s) => {
            const gap = s.needQuantity - s.haveQuantity;
            const { fg, bg } = priorityStyle(s.haveQuantity, s.needQuantity);
            return (
              <div key={s._id} style={{ padding: "11px 0", borderTop: "1px solid #eef1ec" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5 }}>
                  <span style={{ fontWeight: 600 }}>{s.item}</span>
                  <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 600, color: fg, background: bg, padding: "2px 8px", borderRadius: 999 }}>{gap} short</span>
                </div>
                <div style={{ fontSize: 11.5, color: "#9aa39b", marginTop: 2 }}>{s.zone} · {s.haveQuantity}/{s.needQuantity}</div>
              </div>
            );
          })}
          <button onClick={() => navigate("/app/org/shortage")} style={{ marginTop: 14, border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "8px 14px", font: "600 12.5px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", display: "flex", alignItems: "center", gap: 6, width: "100%", justifyContent: "center" }}>
            <span className="ms" style={{ fontSize: 16 }}>inventory</span>View all shortages
          </button>
        </div>
      </div>

      <OrgSettings />
    </PortalLayout>
  );
}

function OrgSettings() {
  const { user, updateUser } = useAuth();
  const [bank, setBank] = useState({
    bankName: user?.bankDetails?.bankName || "",
    accountName: user?.bankDetails?.accountName || "",
    accountNumber: user?.bankDetails?.accountNumber || "",
    branch: user?.bankDetails?.branch || "",
  });
  const [savingBank, setSavingBank] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationSet, setLocationSet] = useState(!!user?.location?.coordinates);

  const saveBankDetails = async () => {
    setSavingBank(true);
    try {
      const saved = await updateBankDetails(bank);
      updateUser({ bankDetails: saved });
      toast.success("Bank details saved — donors can now use Bank Deposit");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save bank details");
    } finally {
      setSavingBank(false);
    }
  };

  const shareLocation = () => {
    if (!navigator.geolocation) { toast.error("Geolocation not supported in this browser"); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const saved = await updateOrgLocation(pos.coords.latitude, pos.coords.longitude);
          updateUser({ location: saved });
          setLocationSet(true);
          toast.success("Location saved — donors nearby can now find you");
        } catch (err) {
          toast.error(err.response?.data?.message || "Failed to save location");
        } finally {
          setLocating(false);
        }
      },
      () => { toast.error("Couldn't get your location — check browser permissions"); setLocating(false); },
      { timeout: 8000 }
    );
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18, marginTop: 18 }}>
      {/* Bank details */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
        <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 4px" }}>Bank deposit details</h3>
        <p style={{ fontSize: 12.5, color: "#7c857d", margin: "0 0 16px" }}>Shown to donors who choose "Bank Deposit" when donating to your campaigns.</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <input placeholder="Bank name" value={bank.bankName} onChange={(e) => setBank((b) => ({ ...b, bankName: e.target.value }))}
            style={{ border: "1px solid #d7ded7", borderRadius: 10, padding: "10px 12px", font: "400 13.5px 'Hanken Grotesk'", outline: "none" }} />
          <input placeholder="Account name" value={bank.accountName} onChange={(e) => setBank((b) => ({ ...b, accountName: e.target.value }))}
            style={{ border: "1px solid #d7ded7", borderRadius: 10, padding: "10px 12px", font: "400 13.5px 'Hanken Grotesk'", outline: "none" }} />
          <input placeholder="Account number" value={bank.accountNumber} onChange={(e) => setBank((b) => ({ ...b, accountNumber: e.target.value }))}
            style={{ border: "1px solid #d7ded7", borderRadius: 10, padding: "10px 12px", font: "400 13.5px 'Hanken Grotesk'", outline: "none" }} />
          <input placeholder="Branch" value={bank.branch} onChange={(e) => setBank((b) => ({ ...b, branch: e.target.value }))}
            style={{ border: "1px solid #d7ded7", borderRadius: 10, padding: "10px 12px", font: "400 13.5px 'Hanken Grotesk'", outline: "none" }} />
        </div>
        <button onClick={saveBankDetails} disabled={savingBank}
          style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 10, padding: "10px 16px", font: "600 13.5px 'Hanken Grotesk'", cursor: savingBank ? "default" : "pointer", opacity: savingBank ? 0.7 : 1 }}>
          {savingBank ? "Saving…" : "Save bank details"}
        </button>
      </div>

      {/* Location */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
        <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 4px" }}>Relief centre location</h3>
        <p style={{ fontSize: 12.5, color: "#7c857d", margin: "0 0 16px" }}>Lets nearby donors find you for in-kind (food, medicine, clothes) drop-offs.</p>
        {locationSet && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#2f6b41", marginBottom: 12 }}>
            <span className="ms" style={{ fontSize: 16 }}>check_circle</span>Location saved
          </div>
        )}
        <button onClick={shareLocation} disabled={locating}
          style={{ border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", borderRadius: 10, padding: "10px 16px", font: "600 13.5px 'Hanken Grotesk'", cursor: locating ? "default" : "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="ms" style={{ fontSize: 17 }}>my_location</span>
          {locating ? "Getting location…" : locationSet ? "Update my location" : "Share my location"}
        </button>
      </div>
    </div>
  );
}
