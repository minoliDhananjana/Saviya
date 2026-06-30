import { useState } from "react";
import toast from "react-hot-toast";
import PortalLayout from "../../components/layout/PortalLayout.jsx";

const ROLE_LABELS = { donor: "Donor", organisation: "Organisation", volunteer: "Volunteer", admin: "Admin" };

const INITIAL_USERS = [
  { id: 1, name: "Nimal Perera",           email: "nimal@email.lk",     role: "donor",        status: "Active",    sf: "#2f6b41", sb: "#e3f0e6" },
  { id: 2, name: "Sarvodaya Operations",    email: "ops@sarvodaya.lk",   role: "organisation", status: "Verified",  sf: "#2f5a6b", sb: "#e2eef2" },
  { id: 3, name: "Tharindu Silva",          email: "tharindu@email.lk",  role: "volunteer",    status: "Active",    sf: "#2f6b41", sb: "#e3f0e6" },
  { id: 4, name: "Amara Dissanayake",       email: "amara@gmail.com",    role: "donor",        status: "Active",    sf: "#2f6b41", sb: "#e3f0e6" },
  { id: 5, name: "Hope Aid Sri Lanka",      email: "info@hopeaid.lk",    role: "organisation", status: "Pending",   sf: "#9a7423", sb: "#f4ecd6" },
  { id: 6, name: "Priya Fernando",          email: "priya@email.lk",     role: "volunteer",    status: "Active",    sf: "#2f6b41", sb: "#e3f0e6" },
  { id: 7, name: "Rebuild Lanka",           email: "admin@rebuild.lk",   role: "organisation", status: "Suspended", sf: "#a8482a", sb: "#f7e7df" },
  { id: 8, name: "Sachini Wijesinghe",      email: "sachini@email.lk",   role: "donor",        status: "Active",    sf: "#2f6b41", sb: "#e3f0e6" },
];

export default function ManageUsers() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const filtered = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole   = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const toggleSuspend = (id) => {
    setUsers((prev) => prev.map((u) => {
      if (u.id !== id) return u;
      const suspended = u.status === "Suspended";
      return { ...u, status: suspended ? "Active" : "Suspended", sf: suspended ? "#2f6b41" : "#a8482a", sb: suspended ? "#e3f0e6" : "#f7e7df" };
    }));
    toast.success("User status updated");
  };

  return (
    <PortalLayout title="Manage users" subtitle="Suspend, reactivate or remove donor, organisation and volunteer accounts.">
      {/* Filter bar */}
      <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…"
          style={{ flex: 1, minWidth: 220, border: "1px solid #d7ded7", borderRadius: 10, padding: "10px 14px", font: "400 14px 'Hanken Grotesk'", outline: "none" }} />
        <div style={{ display: "flex", gap: 8 }}>
          {["all", "donor", "organisation", "volunteer"].map((r) => (
            <button key={r} onClick={() => setRoleFilter(r)}
              style={{ padding: "9px 14px", borderRadius: 9, border: roleFilter === r ? "1.5px solid #618764" : "1.5px solid #d7ded7", background: roleFilter === r ? "#e6efe6" : "#fff", color: roleFilter === r ? "#2f4a33" : "#5b665d", font: "600 13px 'Hanken Grotesk'", cursor: "pointer" }}>
              {r === "all" ? "All" : ROLE_LABELS[r]}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1.4fr 1fr auto", gap: 14, padding: "14px 22px", background: "#f6f7f4", borderBottom: "1px solid #e6e9e4", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em", color: "#8a948b" }}>
          <div>Name</div><div>Role</div><div>Email</div><div>Status</div><div />
        </div>
        {filtered.length === 0 ? (
          <div style={{ padding: "32px", textAlign: "center", color: "#9aa39b", fontSize: 14 }}>No users match your filter.</div>
        ) : (
          filtered.map((u) => (
            <div key={u.id} style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1.4fr 1fr auto", gap: 14, padding: "14px 22px", borderBottom: "1px solid #eef1ec", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#eef1ec", color: "#2f4a33", display: "grid", placeItems: "center", fontWeight: 600, fontSize: 13, flexShrink: 0 }}>
                  {u.name[0]}
                </div>
                <span style={{ fontWeight: 600, fontSize: 13.5 }}>{u.name}</span>
              </div>
              <div style={{ fontSize: 13, color: "#5b665d" }}>{ROLE_LABELS[u.role]}</div>
              <div style={{ fontSize: 13, color: "#5b665d" }}>{u.email}</div>
              <div>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: u.sf, background: u.sb, padding: "4px 10px", borderRadius: 999 }}>{u.status}</span>
              </div>
              <button onClick={() => toggleSuspend(u.id)}
                style={{ border: "1px solid #cdd5cd", background: "#fff", borderRadius: 9, padding: "7px 13px", font: "600 12.5px 'Hanken Grotesk'", cursor: "pointer", color: "#27302a", whiteSpace: "nowrap" }}>
                {u.status === "Suspended" ? "Reactivate" : "Manage"}
              </button>
            </div>
          ))
        )}
      </div>
    </PortalLayout>
  );
}
