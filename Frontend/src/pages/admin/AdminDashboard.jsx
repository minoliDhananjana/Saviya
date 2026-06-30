import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";

const ADMIN_STATS = [
  { icon: "payments",      value: "Rs 12.4M", label: "Total donations",    sub: "+18% this month" },
  { icon: "campaign",      value: "18",        label: "Active campaigns",   sub: "7 pending review" },
  { icon: "corporate_fare",value: "42",        label: "Registered orgs",   sub: "3 pending verify" },
  { icon: "diversity_3",   value: "284",       label: "Active volunteers",  sub: "Across 12 districts" },
  { icon: "group",         value: "8,400",     label: "Families reached",   sub: "This quarter" },
  { icon: "gpp_maybe",     value: "5",         label: "Fraud alerts",       sub: "2 critical" },
];

const CHART_BARS = [
  { month: "Jan", label: "Rs 1.8M", h: "58%" },
  { month: "Feb", label: "Rs 1.2M", h: "39%" },
  { month: "Mar", label: "Rs 2.1M", h: "68%" },
  { month: "Apr", label: "Rs 1.6M", h: "52%" },
  { month: "May", label: "Rs 2.8M", h: "90%" },
  { month: "Jun", label: "Rs 3.1M", h: "100%" },
];

const TRANSACTIONS = [
  { id: 1, donor: "Nimal Perera",       campaign: "Kelani River Flood Relief",     date: "28 Jun", amount: 25000 },
  { id: 2, donor: "Amara Dissanayake",  campaign: "Ratnapura Landslide Emergency", date: "27 Jun", amount: 10000 },
  { id: 3, donor: "Sachini Wijesinghe", campaign: "Kelani River Flood Relief",     date: "27 Jun", amount: 5000  },
  { id: 4, donor: "Ruwan Senanayake",   campaign: "Northern Drought Relief",       date: "26 Jun", amount: 15000 },
  { id: 5, donor: "Lasantha Mendis",    campaign: "Kelani River Flood Relief",     date: "25 Jun", amount: 50000 },
];

const METRICS = [
  { label: "Repeat donors",  value: "62%" },
  { label: "Avg. donation",  value: "Rs 18,400" },
  { label: "Funds disbursed",value: "94%" },
];

export default function AdminDashboard() {
  return (
    <PortalLayout
      title="Platform analytics"
      subtitle="Live overview · updated 2 minutes ago."
      actions={
        <button onClick={() => toast.success("Report exported")}
          style={{ border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", borderRadius: 11, padding: "12px 18px", font: "600 14px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="ms" style={{ fontSize: 18 }}>download</span>Export report
        </button>
      }
    >
      {/* 6 stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 14, marginBottom: 18 }}>
        {ADMIN_STATS.map((s) => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 14, padding: 16 }}>
            <span className="ms" style={{ fontSize: 20, color: "#618764" }}>{s.icon}</span>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 21, fontWeight: 600, lineHeight: 1.1, marginTop: 8 }}>{s.value}</div>
            <div style={{ fontSize: 12, color: "#46514a", fontWeight: 600, marginTop: 4 }}>{s.label}</div>
            <div style={{ fontSize: 11, color: "#8a948b", marginTop: 1 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, marginBottom: 18 }}>
        {/* Bar chart */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 18px" }}>Donations · last 6 months</h3>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 180 }}>
            {CHART_BARS.map((b) => (
              <div key={b.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, height: "100%", justifyContent: "flex-end" }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#2f4a33" }}>{b.label}</div>
                <div style={{ width: "100%", height: b.h, background: "linear-gradient(180deg,#7fa07f,#4a6b50)", borderRadius: "7px 7px 0 0" }} />
                <div style={{ fontSize: 11.5, color: "#8a948b" }}>{b.month}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Donut + metrics */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 14px" }}>Campaign success</h3>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 18 }}>
            <div style={{ width: 96, height: 96, borderRadius: "50%", background: "conic-gradient(#618764 0 71%,#eef1ec 71% 100%)", display: "grid", placeItems: "center", flexShrink: 0 }}>
              <div style={{ width: 68, height: 68, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", fontFamily: "'Newsreader',serif", fontSize: 24, fontWeight: 600 }}>71%</div>
            </div>
            <div style={{ fontSize: 13.5, color: "#6b756d", lineHeight: 1.5 }}>
              of campaigns hit their target. Average <b style={{ color: "#2f4a33" }}>18 days</b> to close.
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {METRICS.map((m) => (
              <div key={m.label} style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span style={{ color: "#6b756d" }}>{m.label}</span>
                <span style={{ fontWeight: 600 }}>{m.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent transactions */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
        <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 6px" }}>Recent transactions</h3>
        {TRANSACTIONS.map((d) => (
          <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0", borderTop: "1px solid #eef1ec" }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: "#eef1ec", display: "grid", placeItems: "center", flexShrink: 0 }}>
              <span className="ms" style={{ fontSize: 18, color: "#618764" }}>payments</span>
            </div>
            <div style={{ flex: 1 }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{d.donor}</span>
              <span style={{ color: "#9aa39b", fontSize: 13 }}> → {d.campaign}</span>
            </div>
            <div style={{ fontSize: 12, color: "#9aa39b" }}>{d.date}</div>
            <div style={{ fontWeight: 600, fontSize: 14, color: "#2f4a33" }}>Rs {d.amount.toLocaleString()}</div>
          </div>
        ))}
      </div>
    </PortalLayout>
  );
}
