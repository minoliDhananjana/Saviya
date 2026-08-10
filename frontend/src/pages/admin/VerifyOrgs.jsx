import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import { fetchPendingRegistrations, approveRegistration } from "../../services/adminService.js";

const RISK_LEVELS = {
  organisation: { label: "Needs doc review", color: "#F28C28", bg: "#FFF1E3" },
  volunteer:    { label: "Skills review",     color: "#146C94", bg: "#E7F1F6" },
};

export default function VerifyOrgs() {
  const [registrations, setRegistrations] = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [actioning,     setActioning]     = useState(null); // id of the card being actioned
  const [filter,        setFilter]        = useState("all"); // "all" | "organisation" | "volunteer"

  useEffect(() => {
    fetchPendingRegistrations()
      .then(setRegistrations)
      .catch(() => toast.error("Failed to load pending registrations"))
      .finally(() => setLoading(false));
  }, []);

  const handleAction = async (id, action) => {
    setActioning(id);
    try {
      const result = await approveRegistration(id, action);
      toast.success(action === "approve" ? "Approved — user can now log in" : "Registration rejected");
      setRegistrations((prev) => prev.filter((r) => r._id !== id));
      if (action === "approve" && !result.notificationSent) {
        toast("Approved, but SMTP email is not configured", { icon: "ℹ️" });
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Action failed");
    } finally {
      setActioning(null);
    }
  };

  const displayed = filter === "all"
    ? registrations
    : registrations.filter((r) => r.role === filter);

  const orgCount = registrations.filter((r) => r.role === "organisation").length;
  const volCount = registrations.filter((r) => r.role === "volunteer").length;

  return (
    <PortalLayout
      title="Pending registrations"
      subtitle="Review and approve organisations and volunteers before they can access the platform."
    >
      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
        {[
          { id: "all",          label: `All (${registrations.length})` },
          { id: "organisation", label: `Organisations (${orgCount})` },
          { id: "volunteer",    label: `Volunteers (${volCount})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id)}
            style={{
              padding: "9px 16px", borderRadius: 10,
              border: filter === t.id ? "1.5px solid #146C94" : "1.5px solid #D8E0E7",
              background: filter === t.id ? "#E7F1F6" : "#fff",
              color: filter === t.id ? "#0A2947" : "#526273",
              font: "600 13.5px 'Hanken Grotesk'", cursor: "pointer",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && (
        <div style={{ padding: 64, textAlign: "center", color: "#6B7785" }}>Loading registrations…</div>
      )}

      {!loading && displayed.length === 0 && (
        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 64, textAlign: "center", color: "#6B7785" }}>
          <span className="ms" style={{ fontSize: 44, display: "block", marginBottom: 12, color: "#E8F3EE" }}>check_circle</span>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#1F2937" }}>All caught up</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>No pending registrations in this category</div>
        </div>
      )}

      {!loading && displayed.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {displayed.map((reg) => {
            const isOrg   = reg.role === "organisation";
            const risk    = RISK_LEVELS[reg.role];
            const busying = actioning === reg._id;
            const ago     = Math.round((Date.now() - new Date(reg.createdAt)) / 3_600_000);

            return (
              <div
                key={reg._id}
                style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 20, display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 18, alignItems: "center" }}
              >
                {/* Avatar */}
                <div style={{ width: 52, height: 52, borderRadius: 14, background: isOrg ? "#E7F1F6" : "#FFF1E3", display: "grid", placeItems: "center" }}>
                  <span className="ms" style={{ fontSize: 26, color: isOrg ? "#146C94" : "#F28C28" }}>
                    {isOrg ? "corporate_fare" : "diversity_3"}
                  </span>
                </div>

                {/* Details */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 5, flexWrap: "wrap" }}>
                    <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 17, fontWeight: 600, margin: 0 }}>
                      {isOrg ? reg.orgName : reg.name}
                    </h3>
                    <span style={{ fontSize: 11, fontWeight: 600, color: risk.color, background: risk.bg, padding: "3px 9px", borderRadius: 99 }}>
                      {isOrg ? "Organisation" : "Volunteer"}
                    </span>
                    <span style={{ fontSize: 11, color: "#6B7785" }}>
                      {ago < 1 ? "Registered just now" : ago < 24 ? `${ago}h ago` : `${Math.round(ago / 24)}d ago`}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: 20, fontSize: 13, color: "#526273", flexWrap: "wrap" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <span className="ms" style={{ fontSize: 15 }}>mail</span>{reg.email}
                    </span>
                    {isOrg && reg.registrationNo && (
                      <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        <span className="ms" style={{ fontSize: 15 }}>badge</span>Reg. {reg.registrationNo}
                      </span>
                    )}
                    {isOrg && reg.district && (
                      <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        <span className="ms" style={{ fontSize: 15 }}>location_on</span>{reg.district}
                      </span>
                    )}
                    {!isOrg && reg.skills?.length > 0 && (
                      <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        <span className="ms" style={{ fontSize: 15 }}>build</span>
                        {reg.skills.slice(0, 4).join(", ")}
                      </span>
                    )}
                    {!isOrg && reg.availability?.length > 0 && (
                      <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        <span className="ms" style={{ fontSize: 15 }}>schedule</span>
                        {reg.availability.join(", ")}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: 9, flexShrink: 0 }}>
                  <button
                    onClick={() => handleAction(reg._id, "reject")}
                    disabled={busying}
                    style={{ border: "1px solid #D8E0E7", background: "#fff", borderRadius: 9, padding: "9px 14px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", color: "#C62828", opacity: busying ? 0.5 : 1 }}
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleAction(reg._id, "approve")}
                    disabled={busying}
                    style={{ border: "none", background: busying ? "#5B825E" : "#146C94", color: "#fff", borderRadius: 9, padding: "9px 18px", font: "600 13px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
                  >
                    {busying
                      ? <><span className="ms animate-spin" style={{ fontSize: 15 }}>progress_activity</span>Processing</>
                      : <><span className="ms" style={{ fontSize: 15 }}>check</span>Approve</>
                    }
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PortalLayout>
  );
}
