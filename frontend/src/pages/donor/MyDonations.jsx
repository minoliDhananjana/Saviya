import { jsPDF } from "jspdf";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext.jsx";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import useFetch from "../../hooks/useFetch.js";
import { fetchMyDonations } from "../../services/donationService.js";

const statusStyle = (s) =>
  s === "Delivered"
    ? { sf: "#146C94", sb: "#E7F1F6" }
    : s === "Confirmed"
    ? { sf: "#2E7D5B", sb: "#E8F3EE" }
    : { sf: "#F28C28", sb: "#FFF1E3" };

export default function MyDonations() {
  const { user } = useAuth();
  const { data: donations, loading, error } = useFetch(fetchMyDonations);

  const totalCash    = (donations || []).filter((d) => d.type === "Cash" && d.status === "Confirmed").reduce((s, d) => s + (d.amount || 0), 0);
  const campaigns    = new Set((donations || []).map((d) => d.campaign?._id)).size;

  const downloadPDF = (d) => {
    const doc = new jsPDF({ unit: "mm", format: "a5" });

    doc.setFillColor(97, 135, 100);
    doc.rect(0, 0, 148, 22, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Saviya Relief Network", 12, 14);

    doc.setTextColor(47, 74, 51);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("Donation Receipt", 12, 34);

    doc.setFontSize(9);
    doc.setTextColor(120, 130, 120);
    doc.setFont("helvetica", "normal");
    doc.text(`Receipt No: ${d.receiptNo || "RCP-000000"}`, 12, 42);
    doc.text(`Issued: ${new Date().toLocaleDateString("en-LK")}`, 12, 48);

    doc.setDrawColor(230, 233, 228);
    doc.line(12, 54, 136, 54);

    const rows = [
      ["Donor name",    user?.name || "Donor"],
      ["Campaign",      d.campaign?.title || "—"],
      ["Date",          new Date(d.createdAt).toLocaleDateString("en-LK")],
      ["Type",          d.type],
      ["Amount",        `Rs ${(d.amount || 0).toLocaleString()}`],
      ["Status",        d.status],
    ];

    let y = 62;
    rows.forEach(([label, value]) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(91, 102, 93);
      doc.text(label, 12, y);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(31, 38, 34);
      doc.text(value, 62, y);
      y += 9;
    });

    doc.setFillColor(230, 239, 230);
    doc.roundedRect(12, y + 4, 124, 14, 3, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(47, 107, 65);
    doc.text("✓  This receipt is valid for tax-deduction purposes under Sri Lanka Inland Revenue.", 18, y + 13);

    doc.setFontSize(8);
    doc.setTextColor(154, 163, 155);
    doc.setFont("helvetica", "normal");
    doc.text("Saviya Relief Network · Colombo, Sri Lanka · saviya.lk", 12, 195);

    doc.save(`Saviya-Receipt-${d.receiptNo || d._id}.pdf`);
    toast.success("Receipt downloaded");
  };

  return (
    <PortalLayout title="My donations" subtitle="Full history with live status and downloadable receipts.">
      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 18, marginBottom: 22 }}>
        {[
          { value: `Rs ${totalCash.toLocaleString()}`, label: "Total donated (cash)" },
          { value: String(donations?.length ?? "—"),    label: "Total donations" },
          { value: String(campaigns),                   label: "Campaigns supported" },
        ].map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 20 }}>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 27, fontWeight: 600 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#6B7785", marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {loading && <div style={{ padding: 48, textAlign: "center", color: "#6B7785" }}>Loading donations…</div>}
      {error   && <div style={{ padding: 16, color: "#C62828" }}>{error}</div>}

      {!loading && !error && (
        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: 14, padding: "14px 22px", background: "#F4F7F9", borderBottom: "1px solid #D8E0E7", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em", color: "#6B7785" }}>
            <div>Campaign</div><div>Date · Type</div><div>Amount</div><div>Status</div><div>Receipt</div>
          </div>
          {(donations || []).length === 0 && (
            <div style={{ padding: 40, textAlign: "center", color: "#6B7785" }}>No donations yet. Browse campaigns to make your first gift!</div>
          )}
          {(donations || []).map((d) => {
            const { sf, sb } = statusStyle(d.status);
            return (
              <div key={d._id} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: 14, padding: "16px 22px", borderBottom: "1px solid #F4F7F9", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{d.campaign?.title || "Campaign"}</div>
                  <div style={{ fontSize: 12, color: "#6B7785" }}>{d.campaign?.district || ""}</div>
                </div>
                <div style={{ fontSize: 13, color: "#526273" }}>
                  {new Date(d.createdAt).toLocaleDateString("en-LK")}<br />{d.type}
                </div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>
                  {d.type === "Cash" ? `Rs ${(d.amount || 0).toLocaleString()}` : "In-kind"}
                </div>
                <div>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: sf, background: sb, padding: "4px 10px", borderRadius: 999 }}>{d.status}</span>
                </div>
                <button onClick={() => downloadPDF(d)}
                  style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 9, padding: "8px 12px", font: "600 12.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, color: "#1F2937" }}>
                  <span className="ms" style={{ fontSize: 16 }}>download</span>PDF
                </button>
              </div>
            );
          })}
        </div>
      )}
    </PortalLayout>
  );
}
