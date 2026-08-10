import { Link, useNavigate, useLocation } from "react-router-dom";
import logo from "../../assets/logo/saviya logo1.png";

const NAV_LINKS = [
  { label: "Home",          to: "/" },
  { label: "Campaigns",     to: "/campaigns" },
  { label: "How it Works",  to: "/how-it-works" },
  { label: "About Us",      to: "/about" },
];

const FOOTER_COLS = [
  { heading: "Platform",     links: [{ label: "Campaigns", to: "/campaigns" }, { label: "How it works", to: "/how-it-works" }, { label: "About Us", to: "/about" }] },
  { heading: "Get involved", links: [{ label: "Donate", to: "/login" }, { label: "Register org", to: "/login" }, { label: "Volunteer", to: "/login" }] },
  { heading: "Trust",        links: [{ label: "Security", to: "/about" }, { label: "Verification", to: "/about" }, { label: "Reports", to: "/login" }] },
];

export function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-3 no-underline" style={{ textDecoration: "none" }}>
      <img
        src={logo}
        alt="Saviya"
        style={{ width: 40, height: 40, borderRadius: 11, objectFit: "cover", boxShadow: "0 4px 12px -4px rgba(20,108,148,.6)" }}
      />
      <div style={{ lineHeight: 1.1 }}>
        <div style={{ fontFamily: "'Newsreader',serif", fontSize: 20, fontWeight: 600, color: light ? "#fff" : "#1F2937" }}>
          Saviya
        </div>
        <div style={{ fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: light ? "#D8E0E7" : "#6B7785", fontWeight: 600 }}>
          Relief Network · Sri Lanka
        </div>
      </div>
    </Link>
  );
}

export default function PublicLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div style={{ minHeight: "100vh", background: "#F4F7F9" }}>
      {/* Sticky nav */}
      <header style={{ position: "sticky", top: 0, zIndex: 40, background: "rgba(244,247,249,.88)", backdropFilter: "blur(12px)", borderBottom: "1px solid #D8E0E7" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "14px 28px", display: "flex", alignItems: "center", gap: 18 }}>
          <Logo />
          <nav style={{ display: "flex", alignItems: "center", gap: 36, fontSize: 14, color: "#1F2937", fontWeight: 500, marginLeft: "auto" }}>
            {NAV_LINKS.map((l) => {
              const active = location.pathname === l.to;
              return (
                <Link key={l.label} to={l.to} style={{ cursor: "pointer", color: active ? "#146C94" : "#1F2937", fontWeight: active ? 700 : 500, textDecoration: "none" }}
                  onMouseEnter={(e) => { if (!active) e.target.style.color = "#146C94"; }}
                  onMouseLeave={(e) => { if (!active) e.target.style.color = "#1F2937"; }}
                >{l.label}</Link>
              );
            })}
          </nav>
          <div style={{ display: "flex", gap: 10, marginLeft: 24 }}>
            <button onClick={() => navigate("/login")} style={{ border: "1px solid #D8E0E7", background: "#fff", color: "#1F2937", borderRadius: 10, padding: "9px 16px", font: "600 14px 'Hanken Grotesk'", cursor: "pointer" }}>
              Login
            </button>
            <button onClick={() => navigate("/login")} style={{ border: "none", background: "#146C94", color: "#fff", borderRadius: 10, padding: "9px 18px", font: "600 14px 'Hanken Grotesk'", cursor: "pointer", boxShadow: "0 6px 16px -6px rgba(20,108,148,.7)" }}>
              Register
            </button>
          </div>
        </div>
      </header>

      {children}

      {/* Footer */}
      <footer style={{ background: "#0A2947", color: "#FFFFFF" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "54px 28px 30px", display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr 1fr", gap: 30 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 14 }}>
              <img src={logo} alt="Saviya" style={{ width: 36, height: 36, borderRadius: 10, objectFit: "cover" }} />
              <div style={{ fontFamily: "'Newsreader',serif", fontSize: 19, fontWeight: 600, color: "#fff" }}>Saviya</div>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.6, maxWidth: 280, margin: "0 0 14px" }}>
              Sri Lanka's transparent disaster relief network — connecting donors, organisations and volunteers.
            </p>
            <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12.5, color: "#D8E0E7" }}>
              <span className="ms" style={{ fontSize: 16 }}>language</span>Available in English &amp; සිංහල
            </div>
          </div>
          {FOOTER_COLS.map((col) => (
            <div key={col.heading}>
              <div style={{ fontWeight: 600, color: "#fff", fontSize: 14, marginBottom: 13 }}>{col.heading}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 9, fontSize: 13.5 }}>
                {col.links.map((l) => (
                  <Link key={l.label} to={l.to} style={{ cursor: "pointer", color: "#FFFFFF", textDecoration: "none" }}
                    onMouseEnter={(e) => e.target.style.color = "#fff"}
                    onMouseLeave={(e) => e.target.style.color = "#FFFFFF"}
                  >{l.label}</Link>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{ borderTop: "1px solid #5B825E", padding: "18px 28px", textAlign: "center", fontSize: 12.5, color: "#8a958b" }}>
          © 2026 Saviya Relief Network · Colombo, Sri Lanka · Secured by Stripe &amp; PayPal
        </div>
      </footer>
    </div>
  );
}
