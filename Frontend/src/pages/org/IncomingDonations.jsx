import PortalLayout from "../../components/layout/PortalLayout.jsx";

const DONATIONS = [
  { id: 1, donor: "Nimal Perera",      campaign: "Kelani River Flood Relief",     type: "Cash",     date: "28 Jun 2026", contact: "nimal@email.lk · +94 77 123 4567", amount: 25000 },
  { id: 2, donor: "Amara Dissanayake", campaign: "Ratnapura Landslide Emergency", type: "Cash",     date: "27 Jun 2026", contact: "amara@gmail.com · +94 71 456 7890", amount: 10000 },
  { id: 3, donor: "Sachini Wijesinghe",campaign: "Kelani River Flood Relief",     type: "Food",     date: "26 Jun 2026", contact: "sachini@email.lk · +94 76 234 5678", amount: 5000 },
  { id: 4, donor: "Ruwan Senanayake",  campaign: "Northern Drought Relief",       type: "Medicine", date: "25 Jun 2026", contact: "ruwan@company.lk · +94 72 345 6789", amount: 15000 },
  { id: 5, donor: "Lasantha Mendis",   campaign: "Kelani River Flood Relief",     type: "Cash",     date: "24 Jun 2026", contact: "lasantha@email.lk · +94 70 567 8901", amount: 50000 },
  { id: 6, donor: "Thilini Jayawardena",campaign: "Ratnapura Landslide Emergency",type: "Clothes",  date: "23 Jun 2026", contact: "thilini@email.lk · +94 78 678 9012", amount: 3500 },
  { id: 7, donor: "Chaminda Gunawardena",campaign: "Northern Drought Relief",     type: "Cash",     date: "22 Jun 2026", contact: "chaminda@biz.lk · +94 77 789 0123",  amount: 100000 },
];

const SUMMARY = [
  { value: "Rs 208,500", label: "Total received" },
  { value: "7",          label: "Donations this week" },
  { value: "3",          label: "Campaigns active" },
];

export default function IncomingDonations() {
  const total = DONATIONS.reduce((s, d) => s + d.amount, 0);
  void total;

  return (
    <PortalLayout title="Incoming donations" subtitle="All donations received across your campaigns.">
      {/* Summary row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 18 }}>
        {SUMMARY.map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 18 }}>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 24, fontWeight: 600 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#7c857d" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1.3fr 0.8fr 0.8fr 1.4fr 1fr", gap: 14, padding: "14px 22px", background: "#f6f7f4", borderBottom: "1px solid #e6e9e4", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em", color: "#8a948b" }}>
          <div>Donor</div><div>Campaign</div><div>Type</div><div>Date</div><div>Contact</div><div>Amount</div>
        </div>
        {DONATIONS.map((d) => (
          <div key={d.id} style={{ display: "grid", gridTemplateColumns: "1.3fr 1.3fr 0.8fr 0.8fr 1.4fr 1fr", gap: 14, padding: "15px 22px", borderBottom: "1px solid #eef1ec", alignItems: "center" }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{d.donor}</div>
            <div style={{ fontSize: 13, color: "#5b665d" }}>{d.campaign}</div>
            <div style={{ fontSize: 13, color: "#5b665d" }}>{d.type}</div>
            <div style={{ fontSize: 13, color: "#5b665d" }}>{d.date}</div>
            <div style={{ fontSize: 12.5, color: "#5b665d" }}>{d.contact}</div>
            <div style={{ fontWeight: 600, fontSize: 14, color: "#2f4a33" }}>Rs {d.amount.toLocaleString()}</div>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
