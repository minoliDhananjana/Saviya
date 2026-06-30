import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import toast from "react-hot-toast";

const NAV_ITEMS = {
  donor: [
    { label: "Dashboard",        icon: "home",           path: "/app/donor/dashboard" },
    { label: "Browse Campaigns", icon: "campaign",       path: "/app/donor/campaigns" },
    { label: "My Donations",     icon: "favorite",       path: "/app/donor/donations" },
    { label: "Profile & Settings",icon: "manage_accounts",path: "/app/donor/profile" },
  ],
  organisation: [
    { label: "Dashboard",        icon: "home",           path: "/app/org/dashboard" },
    { label: "My Campaigns",     icon: "campaign",       path: "/app/org/campaigns" },
    { label: "Create Campaign",  icon: "add_circle",     path: "/app/org/create" },
    { label: "Shortage Reports", icon: "inventory",      path: "/app/org/shortage" },
    { label: "Relief Centres",   icon: "warehouse",      path: "/app/org/centers" },
    { label: "Volunteers",       icon: "diversity_3",    path: "/app/org/volunteers" },
    { label: "Incoming Donations",icon: "payments",      path: "/app/org/donations" },
    { label: "Updates & Photos", icon: "photo_camera",   path: "/app/org/updates" },
  ],
  volunteer: [
    { label: "Dashboard",        icon: "home",           path: "/app/vol/dashboard" },
    { label: "My Tasks",         icon: "task_alt",       path: "/app/vol/tasks" },
    { label: "Schedule",         icon: "calendar_month", path: "/app/vol/schedule" },
    { label: "Profile",          icon: "manage_accounts",path: "/app/vol/profile" },
  ],
  admin: [
    { label: "Analytics",        icon: "monitoring",     path: "/app/admin/dashboard" },
    { label: "Verify Orgs",      icon: "fact_check",     path: "/app/admin/verify" },
    { label: "Approve Campaigns",icon: "gpp_maybe",      path: "/app/admin/approve" },
    { label: "Fraud Alerts",     icon: "policy",         path: "/app/admin/fraud" },
    { label: "Manage Users",     icon: "people",         path: "/app/admin/users" },
    { label: "Disaster Map",     icon: "map",            path: "/app/admin/map" },
    { label: "Reports",          icon: "summarize",      path: "/app/admin/reports" },
  ],
};

const ROLE_LABEL = {
  donor: "Donor account",
  organisation: "Organisation",
  volunteer: "Volunteer",
  admin: "Platform Admin",
};

export default function PortalLayout({ children, title, subtitle, actions }) {
  const { user, logout } = useAuth();
  const location          = useLocation();
  const navigate          = useNavigate();
  const [search, setSearch] = useState("");

  const navItems = NAV_ITEMS[user?.role] || [];
  const initial  = (user?.name || user?.orgName || "U")[0].toUpperCase();
  const name     = user?.orgName || user?.name || "User";
  const sub      = ROLE_LABEL[user?.role] || user?.role;

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out");
    navigate("/login");
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>

      {/* ── Sidebar ── */}
      <aside style={{ width: 248, flexShrink: 0, background: "#fbfcfa", borderRight: "1px solid #e6e9e4", display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh" }}>
        {/* Logo */}
        <Link to="/" style={{ padding: "20px 20px 16px", display: "flex", alignItems: "center", gap: 11, cursor: "pointer", textDecoration: "none" }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "#618764", display: "grid", placeItems: "center", boxShadow: "0 4px 10px -4px rgba(97,135,100,.55)" }}>
            <span className="ms" style={{ fontSize: 18, color: "#fff" }}>volunteer_activism</span>
          </div>
          <div style={{ lineHeight: 1.1 }}>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, color: "#1f2622" }}>Saviya</div>
            <div style={{ fontSize: 9.5, letterSpacing: ".14em", textTransform: "uppercase", color: "#7c857d", fontWeight: 600 }}>Relief Network</div>
          </div>
        </Link>

        {/* Nav */}
        <nav style={{ padding: "6px 12px", flex: 1, overflowY: "auto" }}>
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 13px", borderRadius: 10, marginBottom: 2,
                  background: active ? "#e6efe6" : "transparent",
                  color: active ? "#2f4a33" : "#5b665d",
                  fontWeight: active ? 600 : 500,
                  fontSize: 14, textDecoration: "none",
                  transition: "background .12s",
                }}
                onMouseEnter={(e) => { if (!active) { e.currentTarget.style.background = "#f3f5f2"; } }}
                onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background = "transparent"; } }}
              >
                <span className="ms" style={{ fontSize: 20 }}>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User card */}
        <div style={{ padding: "14px 16px", borderTop: "1px solid #e6e9e4" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#618764", color: "#fff", display: "grid", placeItems: "center", fontWeight: 600, fontSize: 16, flexShrink: 0 }}>
              {initial}
            </div>
            <div style={{ lineHeight: 1.2, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14, color: "#1f2622", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
              <div style={{ fontSize: 11.5, color: "#7c857d" }}>{sub}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{ width: "100%", border: "1px solid #d7ded7", background: "#fff", color: "#5b665d", borderRadius: 9, padding: 8, font: "600 13px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}
          >
            <span className="ms" style={{ fontSize: 17 }}>logout</span>Sign out
          </button>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>

        {/* Topbar */}
        <header style={{ height: 64, flexShrink: 0, borderBottom: "1px solid #e6e9e4", background: "rgba(246,247,244,.9)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", gap: 16, padding: "0 26px", position: "sticky", top: 0, zIndex: 20 }}>
          <div style={{ fontSize: 12.5, color: "#7c857d" }}>{sub}</div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#fff", border: "1px solid #e0e5df", borderRadius: 10, padding: "8px 13px", width: 240 }}>
              <span className="ms" style={{ fontSize: 18, color: "#97a098" }}>search</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search campaigns…"
                style={{ border: "none", outline: "none", background: "none", font: "400 13.5px 'Hanken Grotesk'", width: "100%", color: "#27302a" }}
              />
            </div>
            <button style={{ position: "relative", border: "1px solid #d7ded7", background: "#fff", borderRadius: 9, width: 38, height: 38, cursor: "pointer", display: "grid", placeItems: "center" }}>
              <span className="ms" style={{ fontSize: 20, color: "#46514a" }}>notifications</span>
              <span style={{ position: "absolute", top: 7, right: 8, width: 7, height: 7, borderRadius: "50%", background: "#a8482a" }} />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: "30px 32px 60px", overflowY: "auto", background: "#f6f7f4" }}>
          {/* Page header */}
          {(title || actions) && (
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
              <div>
                {title && <h1 style={{ fontFamily: "'Newsreader',serif", fontSize: 30, fontWeight: 600, margin: "0 0 5px", color: "#1f2622" }}>{title}</h1>}
                {subtitle && <p style={{ margin: 0, color: "#6b756d", fontSize: 14.5 }}>{subtitle}</p>}
              </div>
              {actions && <div style={{ display: "flex", gap: 10 }}>{actions}</div>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
