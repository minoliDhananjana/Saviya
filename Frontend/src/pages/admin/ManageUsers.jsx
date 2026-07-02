import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";
import { fetchAllUsers, toggleUserActive } from "../../services/adminService.js";

const ROLE_LABELS = { donor: "Donor", organisation: "Organisation", volunteer: "Volunteer" };

function statusStyle(user) {
  if (!user.isActive)                              return { label: "Suspended",  sf: "#a8482a", sb: "#f7e7df" };
  if (user.verificationStatus === "pending")       return { label: "Pending",    sf: "#9a7423", sb: "#f4ecd6" };
  if (user.verificationStatus === "rejected")      return { label: "Rejected",   sf: "#a8482a", sb: "#f7e7df" };
  if (user.role === "organisation" && user.isVerified) return { label: "Verified",   sf: "#2f5a6b", sb: "#e2eef2" };
  return                                                  { label: "Active",     sf: "#2f6b41", sb: "#e3f0e6" };
}

export default function ManageUsers() {
  const [users,      setUsers]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [toggling,   setToggling]   = useState(null);

  useEffect(() => {
    fetchAllUsers()
      .then(setUsers)
      .catch(() => toast.error("Failed to load users"))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (id) => {
    setToggling(id);
    try {
      const result = await toggleUserActive(id);
      setUsers((prev) => prev.map((u) => u._id === id ? { ...u, isActive: result.isActive } : u));
      toast.success("User status updated");
    } catch {
      toast.error("Failed to update user");
    } finally {
      setToggling(null);
    }
  };

  const filtered = users.filter((u) => {
    const matchSearch = u.name?.toLowerCase().includes(search.toLowerCase()) ||
                        u.email?.toLowerCase().includes(search.toLowerCase()) ||
                        u.orgName?.toLowerCase().includes(search.toLowerCase());
    const matchRole   = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const counts = {
    all:          users.length,
    donor:        users.filter((u) => u.role === "donor").length,
    organisation: users.filter((u) => u.role === "organisation").length,
    volunteer:    users.filter((u) => u.role === "volunteer").length,
  };

  return (
    <PortalLayout title="Manage users" subtitle="Suspend, reactivate, or review donor, organisation and volunteer accounts.">
      {/* Filter bar */}
      <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email…"
          style={{ flex: 1, minWidth: 220, border: "1px solid #d7ded7", borderRadius: 10, padding: "10px 14px", font: "400 14px 'Hanken Grotesk'", outline: "none" }}
        />
        <div style={{ display: "flex", gap: 8 }}>
          {["all", "donor", "organisation", "volunteer"].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              style={{ padding: "9px 14px", borderRadius: 9, border: roleFilter === r ? "1.5px solid #618764" : "1.5px solid #d7ded7", background: roleFilter === r ? "#e6efe6" : "#fff", color: roleFilter === r ? "#2f4a33" : "#5b665d", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}
            >
              {r === "all" ? `All (${counts.all})` : `${ROLE_LABELS[r]} (${counts[r]})`}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, overflow: "hidden" }}>
        {/* Header */}
        <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1.6fr 1fr auto", gap: 14, padding: "13px 22px", background: "#f6f7f4", borderBottom: "1px solid #e6e9e4", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em", color: "#8a948b" }}>
          <div>Name</div><div>Role</div><div>Email</div><div>Status</div><div />
        </div>

        {loading && (
          <div style={{ padding: 40, textAlign: "center", color: "#8a948b" }}>Loading users…</div>
        )}

        {!loading && filtered.length === 0 && (
          <div style={{ padding: 32, textAlign: "center", color: "#9aa39b", fontSize: 14 }}>No users match your filter.</div>
        )}

        {!loading && filtered.map((u) => {
          const { label, sf, sb } = statusStyle(u);
          const displayName = u.role === "organisation" ? (u.orgName || u.name) : u.name;
          const isBusy = toggling === u._id;

          return (
            <div
              key={u._id}
              style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1.6fr 1fr auto", gap: 14, padding: "14px 22px", borderBottom: "1px solid #eef1ec", alignItems: "center" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#eef1ec", color: "#2f4a33", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>
                  {displayName?.[0]?.toUpperCase() || "?"}
                </div>
                <span style={{ fontWeight: 600, fontSize: 13.5 }}>{displayName}</span>
              </div>
              <div style={{ fontSize: 13, color: "#5b665d" }}>{ROLE_LABELS[u.role] || u.role}</div>
              <div style={{ fontSize: 13, color: "#5b665d", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.email}</div>
              <div>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: sf, background: sb, padding: "4px 10px", borderRadius: 999 }}>{label}</span>
              </div>
              <button
                onClick={() => handleToggle(u._id)}
                disabled={isBusy}
                style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "7px 13px", font: "600 12.5px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", whiteSpace: "nowrap", opacity: isBusy ? 0.5 : 1, display: "flex", alignItems: "center", gap: 5 }}
              >
                {isBusy
                  ? <span className="ms animate-spin" style={{ fontSize: 14 }}>progress_activity</span>
                  : u.isActive ? "Suspend" : "Reactivate"
                }
              </button>
            </div>
          );
        })}
      </div>
    </PortalLayout>
  );
}
