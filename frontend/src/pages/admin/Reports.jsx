import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchReportsSummary } from "../../services/adminService.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const money = (value = 0) => `Rs ${Math.round(value).toLocaleString()}`;

function Stat({ icon, label, value, sub }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 19 }}>
      <div style={{ width: 38, height: 38, borderRadius: 10, background: "#E7F1F6", display: "grid", placeItems: "center", marginBottom: 12 }}><span className="ms" style={{ color: "#146C94", fontSize: 20 }}>{icon}</span></div>
      <div style={{ fontFamily: "'Newsreader',serif", fontSize: 23, fontWeight: 600 }}>{value}</div>
      <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>{label}</div>
      <div style={{ fontSize: 11.5, color: "#6B7785", marginTop: 2 }}>{sub}</div>
    </div>
  );
}

export default function Reports() {
  const { data, loading, error, refetch } = useFetch(fetchReportsSummary);
  const donors = data?.donorStats;
  const campaigns = data?.campaignStats;
  const monthly = data?.monthlyDonations || [];
  const maxMonthly = Math.max(...monthly.map((row) => row.total), 1);

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ["Metric", "Value"],
      ["Total confirmed donations", donors.totalDonationCount],
      ["Total donation value (LKR)", donors.totalDonationValue],
      ["Unique donors", donors.uniqueDonors],
      ["Repeat donors", donors.repeatDonors],
      ["Average donation (LKR)", donors.averageDonation],
      ["Campaigns", campaigns.total],
      ["Funded campaigns", campaigns.funded],
      ["Campaign success rate (%)", campaigns.successRate],
      [],
      ["Month", "Donation count", "Donation value (LKR)"],
      ...monthly.map((row) => [`${MONTHS[row._id.month - 1]} ${row._id.year}`, row.count, row.total]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `saviya-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PortalLayout
      title="Reports & analytics"
      subtitle="Live donation totals, donor statistics, campaign outcomes, and monthly reporting."
      actions={<div style={{ display: "flex", gap: 9 }}><button onClick={refetch} style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 10, padding: "10px 15px", fontWeight: 600, cursor: "pointer" }}>Refresh</button><button onClick={exportCsv} disabled={!data} style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 10, padding: "10px 16px", fontWeight: 600, cursor: "pointer" }}>Export CSV</button></div>}
    >
      {loading && <div style={{ padding: 48, textAlign: "center", color: "#6B7785" }}>Loading live analytics...</div>}
      {error && <div style={{ padding: 18, color: "#C62828", background: "#FBE9E9", borderRadius: 12 }}>{error}</div>}

      {!loading && !error && data && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 14, marginBottom: 18 }}>
            <Stat icon="payments" label="Donation total" value={money(donors.totalDonationValue)} sub={`${donors.totalDonationCount} confirmed donations`} />
            <Stat icon="person" label="Unique donors" value={donors.uniqueDonors} sub="Confirmed cash donors" />
            <Stat icon="repeat" label="Repeat donors" value={donors.repeatDonors} sub={`${donors.uniqueDonors ? Math.round((donors.repeatDonors / donors.uniqueDonors) * 100) : 0}% repeat rate`} />
            <Stat icon="calculate" label="Average donation" value={money(donors.averageDonation)} sub="Confirmed cash average" />
            <Stat icon="campaign" label="Campaign success" value={`${campaigns.successRate.toFixed(1)}%`} sub={`${campaigns.funded} of ${campaigns.total} reached target`} />
            <Stat icon="monitoring" label="Funding progress" value={`${campaigns.fundingRate.toFixed(1)}%`} sub={`${money(campaigns.totalRaised)} of ${money(campaigns.totalTarget)}`} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, marginBottom: 18 }}>
            <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, margin: "0 0 18px" }}>Monthly confirmed donations</h3>
              {monthly.length === 0 ? <div style={{ padding: 40, textAlign: "center", color: "#6B7785" }}>No confirmed donation data yet.</div> : (
                <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 220 }}>
                  {monthly.map((row) => (
                    <div key={`${row._id.year}-${row._id.month}`} style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", gap: 7, minWidth: 34 }}>
                      <div style={{ fontSize: 10.5, fontWeight: 600 }}>{money(row.total)}</div>
                      <div title={`${row.count} donations`} style={{ width: "100%", maxWidth: 54, height: `${Math.max(6, (row.total / maxMonthly) * 160)}px`, borderRadius: "7px 7px 0 0", background: "linear-gradient(180deg,#146C94,#0A2947)" }} />
                      <div style={{ fontSize: 11, color: "#6B7785" }}>{MONTHS[row._id.month - 1]} {String(row._id.year).slice(-2)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, margin: "0 0 16px" }}>Campaign outcomes</h3>
              {[
                ["Total approved", campaigns.total],
                ["Active / urgent", campaigns.active],
                ["Closed", campaigns.closed],
                ["Reached funding target", campaigns.funded],
              ].map(([label, value]) => <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "11px 0", borderTop: "1px solid #F4F7F9", fontSize: 13.5 }}><span style={{ color: "#526273" }}>{label}</span><strong>{value}</strong></div>)}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, margin: "0 0 12px" }}>Campaigns by district</h3>
              {(data.campaignsByDistrict || []).map((row) => <div key={row._id || "Unknown"} style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 18, padding: "10px 0", borderTop: "1px solid #F4F7F9", fontSize: 13 }}><span>{row._id || "Unknown"}</span><span>{row.count} campaigns</span><strong>{money(row.raised)}</strong></div>)}
            </div>
            <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 22 }}>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, margin: "0 0 12px" }}>Donations by type</h3>
              {(data.donationsByType || []).map((row) => <div key={row._id} style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 18, padding: "10px 0", borderTop: "1px solid #F4F7F9", fontSize: 13 }}><span>{row._id}</span><span>{row.count} donations</span><strong>{row._id === "Cash" ? money(row.total) : "Delivered"}</strong></div>)}
            </div>
          </div>
        </>
      )}
    </PortalLayout>
  );
}
