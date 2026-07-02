import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchIncomingDonations, confirmDonation } from "../../services/donationService.js";

const fmt = (n) => `Rs ${(n || 0).toLocaleString()}`;

const statusStyle = (s) =>
  s === "Pending"
    ? { fg: "#9a7423", bg: "#f4ecd6" }
    : s === "Delivered"
    ? { fg: "#2f5a6b", bg: "#e2eef2" }
    : { fg: "#2f6b41", bg: "#e3f0e6" };

export default function IncomingDonations() {
  const { data: donations, loading, error, refetch } = useFetch(fetchIncomingDonations);

  const totalReceived = (donations || [])
    .filter((d) => d.type === "Cash" && d.status !== "Pending")
    .reduce((s, d) => s + (d.amount || 0), 0);
  const pendingCount   = (donations || []).filter((d) => d.status === "Pending").length;
  const campaignCount  = new Set((donations || []).map((d) => d.campaign?._id)).size;

  const SUMMARY = [
    { value: fmt(totalReceived),            label: "Total received" },
    { value: String((donations || []).length), label: "Total donations" },
    { value: String(pendingCount),           label: "Pending confirmation" },
    { value: String(campaignCount),          label: "Campaigns" },
  ];

  const handleConfirm = async (donation) => {
    try {
      await confirmDonation(donation._id);
      toast.success(donation.type === "Cash" ? "Deposit confirmed and added to campaign total" : "Marked as received");
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to confirm donation");
    }
  };

  return (
    <PortalLayout title="Incoming donations" subtitle="All donations received across your campaigns.">
      {/* Summary row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 18 }}>
        {SUMMARY.map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 18 }}>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 24, fontWeight: 600 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#7c857d" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {loading && <div style={{ padding: 48, textAlign: "center", color: "#8a948b" }}>Loading donations…</div>}
      {error && <div style={{ padding: 16, color: "#a8482a" }}>{error}</div>}

      {!loading && !error && (
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1.3fr 0.8fr 0.8fr 1fr 1fr auto", gap: 14, padding: "14px 22px", background: "#f6f7f4", borderBottom: "1px solid #e6e9e4", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em", color: "#8a948b" }}>
            <div>Donor</div><div>Campaign</div><div>Type</div><div>Date</div><div>Amount</div><div>Status</div><div></div>
          </div>

          {(donations || []).length === 0 && (
            <div style={{ padding: 40, textAlign: "center", color: "#8a948b" }}>No donations received yet.</div>
          )}

          {(donations || []).map((d) => {
            const { fg, bg } = statusStyle(d.status);
            return (
              <div key={d._id} style={{ display: "grid", gridTemplateColumns: "1.3fr 1.3fr 0.8fr 0.8fr 1fr 1fr auto", gap: 14, padding: "15px 22px", borderBottom: "1px solid #eef1ec", alignItems: "center" }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{d.isAnonymous ? "Anonymous" : d.donor?.name || "Donor"}</div>
                <div style={{ fontSize: 13, color: "#5b665d" }}>{d.campaign?.title || "—"}</div>
                <div style={{ fontSize: 13, color: "#5b665d" }}>{d.type}</div>
                <div style={{ fontSize: 13, color: "#5b665d" }}>{new Date(d.createdAt).toLocaleDateString("en-LK")}</div>
                <div style={{ fontWeight: 600, fontSize: 14, color: "#2f4a33" }}>{d.type === "Cash" ? fmt(d.amount) : "In-kind"}</div>
                <div>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: fg, background: bg, padding: "3px 9px", borderRadius: 999 }}>{d.status}</span>
                </div>
                <div>
                  {d.status === "Pending" && (
                    <button onClick={() => handleConfirm(d)}
                      style={{ border: "1px solid #618764", background: "#e6efe6", color: "#2f4a33", borderRadius: 8, padding: "6px 11px", font: "600 12px 'Hanken Grotesk'", cursor: "pointer", whiteSpace: "nowrap" }}>
                      Confirm receipt
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PortalLayout>
  );
}
