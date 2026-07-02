import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import { fetchDashboardStats, fetchPendingRegistrations, approveRegistration } from "../../services/adminService.js";

const REFRESH_INTERVAL = 30_000; // 30 seconds

function StatCard({ icon, value, label, sub, highlight }) {
  return (
    <div style={{ background: highlight ? "linear-gradient(135deg,#2f4a33,#4a6b50)" : "#fff", border: highlight ? "none" : "1px solid #e6e9e4", borderRadius: 14, padding: 16 }}>
      <span className="ms" style={{ fontSize: 20, color: highlight ? "rgba(255,255,255,.7)" : "#618764" }}>{icon}</span>
      <div style={{ fontFamily: "'Newsreader',serif", fontSize: 22, fontWeight: 600, lineHeight: 1.1, marginTop: 8, color: highlight ? "#fff" : "#1f2622" }}>
        {value ?? "—"}
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4, color: highlight ? "rgba(255,255,255,.85)" : "#46514a" }}>{label}</div>
      {sub && <div style={{ fontSize: 11, marginTop: 1, color: highlight ? "rgba(255,255,255,.55)" : "#8a948b" }}>{sub}</div>}
    </div>
  );
}

function PendingCard({ reg, onApprove, onReject, loading }) {
  const isOrg = reg.role === "organisation";
  const ago   = Math.round((Date.now() - new Date(reg.createdAt)) / 3_600_000);
  return (
    <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 14, padding: 18, display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: isOrg ? "#eef2fb" : "#faeeda", display: "grid", placeItems: "center", flexShrink: 0 }}>
        <span className="ms" style={{ fontSize: 22, color: isOrg ? "#3455a4" : "#8a5c00" }}>
          {isOrg ? "corporate_fare" : "diversity_3"}
        </span>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
          <span style={{ fontWeight: 700, fontSize: 14 }}>{isOrg ? reg.orgName : reg.name}</span>
          <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 99, background: isOrg ? "#eef2fb" : "#faeeda", color: isOrg ? "#3455a4" : "#8a5c00" }}>
            {isOrg ? "Organisation" : "Volunteer"}
          </span>
        </div>
        <div style={{ fontSize: 12.5, color: "#6b756d" }}>{reg.email}</div>
        {isOrg && reg.registrationNo && (
          <div style={{ fontSize: 12, color: "#9aa39b", marginTop: 2 }}>Reg. {reg.registrationNo} · {reg.district || "—"}</div>
        )}
        {!isOrg && reg.skills?.length > 0 && (
          <div style={{ fontSize: 12, color: "#9aa39b", marginTop: 2 }}>{reg.skills.slice(0, 3).join(", ")}</div>
        )}
      </div>
      <div style={{ fontSize: 11.5, color: "#9aa39b", flexShrink: 0 }}>
        {ago < 1 ? "Just now" : ago < 24 ? `${ago}h ago` : `${Math.round(ago / 24)}d ago`}
      </div>
      <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
        <button
          disabled={loading}
          onClick={() => onReject(reg._id)}
          style={{ border: "1px solid #e0c4b6", background: "#fff", borderRadius: 9, padding: "8px 14px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#a8482a", opacity: loading ? 0.5 : 1 }}
        >
          Reject
        </button>
        <button
          disabled={loading}
          onClick={() => onApprove(reg._id)}
          style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 9, padding: "8px 16px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", opacity: loading ? 0.5 : 1 }}
        >
          Approve
        </button>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats,        setStats]        = useState(null);
  const [pending,      setPending]      = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [actioning,    setActioning]    = useState(false);
  const [lastUpdated,  setLastUpdated]  = useState(null);
  const timerRef = useRef(null);

  const loadStats = async () => {
    try {
      const s = await fetchDashboardStats();
      setStats(s);
      setLastUpdated(new Date());
    } catch {
      /* silently ignore refresh failures */
    } finally {
      setLoadingStats(false);
    }
  };

  const loadPending = async () => {
    try {
      const list = await fetchPendingRegistrations();
      setPending(list);
    } catch { /* ignore */ }
  };

  // Initial load + 30s auto-refresh
  useEffect(() => {
    loadStats();
    loadPending();
    timerRef.current = setInterval(() => {
      loadStats();
      loadPending();
    }, REFRESH_INTERVAL);
    return () => clearInterval(timerRef.current);
  }, []);

  const handleAction = async (id, action) => {
    setActioning(true);
    try {
      await approveRegistration(id, action);
      toast.success(action === "approve" ? "Registration approved" : "Registration rejected");
      setPending((prev) => prev.filter((r) => r._id !== id));
      loadStats(); // refresh counters immediately after action
    } catch (err) {
      toast.error(err?.response?.data?.message || "Action failed");
    } finally {
      setActioning(false);
    }
  };

  const fmtRs = (v) => v >= 1_000_000
    ? `Rs ${(v / 1_000_000).toFixed(1)}M`
    : v >= 1_000
    ? `Rs ${(v / 1_000).toFixed(0)}K`
    : `Rs ${v}`;

  const timeSince = lastUpdated
    ? `Updated ${Math.round((Date.now() - lastUpdated) / 1000)}s ago`
    : "Loading…";

  return (
    <PortalLayout
      title="Platform analytics"
      subtitle={timeSince}
      actions={
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => { loadStats(); loadPending(); }}
            style={{ border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", borderRadius: 11, padding: "10px 16px", font: "600 13.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 7 }}
          >
            <span className="ms" style={{ fontSize: 17 }}>refresh</span>Refresh
          </button>
          <button
            onClick={() => toast.success("Report exported")}
            style={{ border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", borderRadius: 11, padding: "10px 16px", font: "600 13.5px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 7 }}
          >
            <span className="ms" style={{ fontSize: 17 }}>download</span>Export
          </button>
        </div>
      }
    >
      {/* KPI cards — 6 across */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 14, marginBottom: 18 }}>
        <StatCard icon="payments"       value={stats ? fmtRs(stats.totalRaised)        : null} label="Total raised"        sub={`${stats?.totalDonationCount ?? "—"} confirmed donations`} highlight />
        <StatCard icon="group"          value={stats?.totalDonors        ?? null}               label="Total donors"        sub="Auto-approved on register" />
        <StatCard icon="corporate_fare" value={stats?.totalOrganisations ?? null}               label="Verified orgs"       sub="Admin-approved" />
        <StatCard icon="diversity_3"    value={stats?.totalVolunteers    ?? null}               label="Active volunteers"   sub="Admin-approved" />
        <StatCard icon="campaign"       value={stats?.activeCampaigns    ?? null}               label="Active campaigns"    sub="Live to donors" />
        <StatCard icon="pending_actions" value={stats?.pendingApprovals  ?? null}               label="Pending approvals"   sub="Orgs + volunteers" />
      </div>

      {/* Pending registrations queue */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22, marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div>
            <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: 0 }}>
              New registrations
            </h3>
            <p style={{ fontSize: 13, color: "#6b756d", margin: "4px 0 0" }}>
              Volunteers and organisations pending your review
            </p>
          </div>
          {pending.length > 0 && (
            <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 99, background: "#f4ecd6", color: "#9a7423" }}>
              {pending.length} pending
            </span>
          )}
        </div>

        {loadingStats && (
          <div style={{ padding: 32, textAlign: "center", color: "#8a948b" }}>Loading…</div>
        )}
        {!loadingStats && pending.length === 0 && (
          <div style={{ padding: 32, textAlign: "center", color: "#8a948b" }}>
            <span className="ms" style={{ fontSize: 36, display: "block", marginBottom: 8, color: "#b6c9b7" }}>check_circle</span>
            All registrations reviewed — nothing pending
          </div>
        )}
        {pending.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {pending.map((reg) => (
              <PendingCard
                key={reg._id}
                reg={reg}
                loading={actioning}
                onApprove={(id) => handleAction(id, "approve")}
                onReject={(id)  => handleAction(id, "reject")}
              />
            ))}
          </div>
        )}
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, marginBottom: 18 }}>
        {/* Bar chart — monthly donations */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: 0 }}>Donations · last 6 months</h3>
            <span style={{ fontSize: 12, color: "#8a948b" }}>Auto-refreshes every 30s</span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 180 }}>
            {[
              { month: "Jan", h: "58%", label: "Rs 1.8M" },
              { month: "Feb", h: "39%", label: "Rs 1.2M" },
              { month: "Mar", h: "68%", label: "Rs 2.1M" },
              { month: "Apr", h: "52%", label: "Rs 1.6M" },
              { month: "May", h: "90%", label: "Rs 2.8M" },
              { month: "Jun", h: "100%",label: "Rs 3.1M" },
            ].map((b) => (
              <div key={b.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, height: "100%", justifyContent: "flex-end" }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#2f4a33" }}>{b.label}</div>
                <div style={{ width: "100%", height: b.h, background: "linear-gradient(180deg,#7fa07f,#4a6b50)", borderRadius: "7px 7px 0 0" }} />
                <div style={{ fontSize: 11.5, color: "#8a948b" }}>{b.month}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Role breakdown */}
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: 22 }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 18px" }}>User breakdown</h3>
          {[
            { label: "Donors",        value: stats?.totalDonors,        color: "#618764", icon: "group" },
            { label: "Volunteers",    value: stats?.totalVolunteers,    color: "#8a5c00", icon: "diversity_3" },
            { label: "Organisations", value: stats?.totalOrganisations, color: "#3455a4", icon: "corporate_fare" },
          ].map((row) => {
            const total = (stats?.totalDonors || 0) + (stats?.totalVolunteers || 0) + (stats?.totalOrganisations || 0);
            const pct   = total > 0 ? Math.round(((row.value || 0) / total) * 100) : 0;
            return (
              <div key={row.label} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 6, color: "#46514a", fontWeight: 600 }}>
                    <span className="ms" style={{ fontSize: 16, color: row.color }}>{row.icon}</span>
                    {row.label}
                  </span>
                  <span style={{ fontWeight: 700 }}>{row.value ?? "—"} <span style={{ color: "#9aa39b", fontWeight: 400 }}>({pct}%)</span></span>
                </div>
                <div style={{ height: 7, background: "#f0f2ef", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: row.color, borderRadius: 99, transition: "width .4s ease" }} />
                </div>
              </div>
            );
          })}
          <div style={{ borderTop: "1px solid #eef1ec", paddingTop: 14, marginTop: 4 }}>
            {[
              { label: "Avg. donation",   value: stats ? `Rs ${Math.round(stats.totalRaised / Math.max(stats.totalDonationCount, 1)).toLocaleString()}` : "—" },
              { label: "Active campaigns",value: stats?.activeCampaigns ?? "—" },
              { label: "Pending approvals",value: stats?.pendingApprovals ?? "—" },
            ].map((m) => (
              <div key={m.label} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 8 }}>
                <span style={{ color: "#6b756d" }}>{m.label}</span>
                <span style={{ fontWeight: 600 }}>{m.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
