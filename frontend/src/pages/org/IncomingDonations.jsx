import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchIncomingDonations, confirmDonation } from "../../services/donationService.js";

const fmt = (n) => `Rs ${(n || 0).toLocaleString()}`;

const statusStyle = (s) =>
  s === "Pending"
    ? { fg: "#F28C28", bg: "#FFF1E3" }
    : s === "Delivered"
    ? { fg: "#146C94", bg: "#E7F1F6" }
    : { fg: "#2E7D5B", bg: "#E8F3EE" };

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
          <div key={s.label} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 18 }}>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 24, fontWeight: 600 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#6B7785" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {loading && <div style={{ padding: 48, textAlign: "center", color: "#6B7785" }}>Loading donations…</div>}
      {error && <div style={{ padding: 16, color: "#C62828" }}>{error}</div>}

      {!loading && !error && (
        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1.3fr 0.8fr 0.8fr 1fr 1fr auto", gap: 14, padding: "14px 22px", background: "#F4F7F9", borderBottom: "1px solid #D8E0E7", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em", color: "#6B7785" }}>
            <div>Donor</div><div>Campaign</div><div>Type</div><div>Date</div><div>Amount</div><div>Status</div><div></div>
          </div>

          {(donations || []).length === 0 && (
            <div style={{ padding: 40, textAlign: "center", color: "#6B7785" }}>No donations received yet.</div>
          )}

          {(donations || []).map((d) => {
            const { fg, bg } = statusStyle(d.status);
            return (
              <div key={d._id} style={{ display: "grid", gridTemplateColumns: "1.3fr 1.3fr 0.8fr 0.8fr 1fr 1fr auto", gap: 14, padding: "15px 22px", borderBottom: "1px solid #F4F7F9", alignItems: "center" }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{d.isAnonymous ? "Anonymous" : d.donor?.name || "Donor"}</div>
                <div style={{ fontSize: 13, color: "#526273" }}>{d.campaign?.title || "—"}</div>
                <div style={{ fontSize: 13, color: "#526273" }}>{d.type}</div>
                <div style={{ fontSize: 13, color: "#526273" }}>{new Date(d.createdAt).toLocaleDateString("en-LK")}</div>
                <div style={{ fontWeight: 600, fontSize: 14, color: "#0A2947" }}>{d.type === "Cash" ? fmt(d.amount) : "In-kind"}</div>
                <div>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: fg, background: bg, padding: "3px 9px", borderRadius: 999 }}>{d.status}</span>
                </div>
                <div>
                  {d.status === "Pending" && (
                    <button onClick={() => handleConfirm(d)}
                      style={{ border: "1px solid #146C94", background: "#E7F1F6", color: "#0A2947", borderRadius: 8, padding: "6px 11px", font: "600 12px 'Hanken Grotesk'", cursor: "pointer", whiteSpace: "nowrap" }}>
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
