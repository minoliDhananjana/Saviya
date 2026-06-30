import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

// ─── Mock data ───────────────────────────────────────────────────────────────
const CAMPAIGNS = [
  {
    id: 1, type: "Flood",     typeIcon: "flood",
    tint: "linear-gradient(135deg,#39606b,#6c9aa0)",
    urgLabel: "Critical", urgFg: "#a8482a", urgBg: "#f7e7df",
    loc: "Kelani River Basin, Western Province",
    name: "Kelani River Flood Relief",
    org: "Sarvodaya", raised: 4200000, target: 6000000, donors: 1840, days: 12,
  },
  {
    id: 2, type: "Landslide", typeIcon: "landslide",
    tint: "linear-gradient(135deg,#6f6147,#a89377)",
    urgLabel: "Critical", urgFg: "#a8482a", urgBg: "#f7e7df",
    loc: "Ratnapura District, Sabaragamuwa",
    name: "Ratnapura Landslide Emergency",
    org: "Red Cross Sri Lanka", raised: 2800000, target: 5000000, donors: 942, days: 8,
  },
  {
    id: 3, type: "Cyclone",   typeIcon: "cyclone",
    tint: "linear-gradient(135deg,#4d5a72,#8893ad)",
    urgLabel: "High",     urgFg: "#9a7423", urgBg: "#f4ecd6",
    loc: "Jaffna Peninsula, Northern Province",
    name: "Northern Cyclone Shelter Fund",
    org: "CARE International", raised: 3600000, target: 8000000, donors: 1205, days: 21,
  },
  {
    id: 4, type: "Flood",     typeIcon: "flood",
    tint: "linear-gradient(135deg,#39606b,#6c9aa0)",
    urgLabel: "High",     urgFg: "#9a7423", urgBg: "#f4ecd6",
    loc: "Matara District, Southern Province",
    name: "Matara Flood Recovery",
    org: "Save the Children LK", raised: 1100000, target: 3000000, donors: 411, days: 18,
  },
  {
    id: 5, type: "Drought",   typeIcon: "water_drop",
    tint: "linear-gradient(135deg,#8a7c4d,#bfae77)",
    urgLabel: "High",     urgFg: "#9a7423", urgBg: "#f4ecd6",
    loc: "Mannar District, Northern Province",
    name: "Mannar Drought Relief",
    org: "World Vision Lanka", raised: 890000, target: 2500000, donors: 319, days: 30,
  },
  {
    id: 6, type: "Landslide", typeIcon: "landslide",
    tint: "linear-gradient(135deg,#6f6147,#a89377)",
    urgLabel: "Stable",   urgFg: "#2f6b41", urgBg: "#e3f0e6",
    loc: "Badulla District, Uva Province",
    name: "Badulla Hill Recovery",
    org: "Sarvodaya", raised: 2200000, target: 2500000, donors: 780, days: 45,
  },
];

const STEPS = [
  { icon: "favorite",      h: "Donate securely",    p: "Choose cash or in-kind donations. All payments are processed through verified gateways and protected end-to-end." },
  { icon: "account_tree",  h: "Track every rupee",  p: "Follow your donation from payment through procurement to the family it reached — with itemised logs and field photos." },
  { icon: "groups",        h: "See the impact",     p: "Verified organisations post real field updates so you always know what your gift achieved on the ground." },
];

const GALLERY = [
  { colSpan: 2, rowSpan: 2, tint: "linear-gradient(135deg,#39606b,#6c9aa0)", tag: "Flood Relief",   icon: "flood",      loc: "Kelani, Western",  caption: "Distributing emergency food packs to displaced families" },
  { colSpan: 1, rowSpan: 1, tint: "linear-gradient(135deg,#6f6147,#a89377)", tag: "Landslide",     icon: "landslide",  loc: "Ratnapura",        caption: "Rescue teams clearing debris" },
  { colSpan: 1, rowSpan: 1, tint: "linear-gradient(135deg,#2f4a33,#618764)", tag: "Medical",       icon: "medication", loc: "Jaffna, Northern", caption: "Mobile medical camp in session" },
  { colSpan: 1, rowSpan: 1, tint: "linear-gradient(135deg,#4d5a72,#8893ad)", tag: "Shelter",       icon: "home",       loc: "Galle, Southern",  caption: "Temporary shelters erected" },
  { colSpan: 2, rowSpan: 1, tint: "linear-gradient(135deg,#8a7c4d,#bfae77)", tag: "Drought Aid",   icon: "water_drop", loc: "Mannar, Northern", caption: "Clean water delivery to remote villages" },
];

const MAP_PINS = [
  { left: "44%", top: "52%", size: 14, sev: "#a8482a" },
  { left: "38%", top: "62%", size: 12, sev: "#a8482a" },
  { left: "52%", top: "44%", size: 11, sev: "#9a7423" },
  { left: "34%", top: "28%", size: 10, sev: "#9a7423" },
  { left: "60%", top: "30%", size: 9,  sev: "#9a7423" },
  { left: "48%", top: "70%", size: 10, sev: "#46714b" },
  { left: "42%", top: "82%", size: 9,  sev: "#46714b" },
  { left: "56%", top: "58%", size: 8,  sev: "#46714b" },
  { left: "30%", top: "46%", size: 9,  sev: "#9a7423" },
];

const fmt = (n) =>
  n >= 1000000 ? `Rs ${(n / 1000000).toFixed(1)}M` : `Rs ${(n / 1000).toFixed(0)}K`;

// ─── Logo component ───────────────────────────────────────────────────────────
function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-3 no-underline" style={{ textDecoration: "none" }}>
      <div
        style={{
          width: 39, height: 40, borderRadius: 11,
          background: "#618764",
          boxShadow: "0 4px 12px -4px rgba(97,135,100,.6)",
          display: "grid", placeItems: "center",
        }}
      >
        <span className="ms text-white" style={{ fontSize: 20 }}>volunteer_activism</span>
      </div>
      <div style={{ lineHeight: 1.1 }}>
        <div style={{ fontFamily: "'Newsreader',serif", fontSize: 20, fontWeight: 600, color: light ? "#fff" : "#27302a" }}>
          Saviya
        </div>
        <div style={{ fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: light ? "#aebfae" : "#7c857d", fontWeight: 600 }}>
          Relief Network · Sri Lanka
        </div>
      </div>
    </Link>
  );
}

// ─── Campaign Card ────────────────────────────────────────────────────────────
function CampaignCard({ c }) {
  const navigate = useNavigate();
  const pct = Math.round((c.raised / c.target) * 100);
  return (
    <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 18, overflow: "hidden", boxShadow: "0 1px 2px rgba(31,38,34,.04)", display: "flex", flexDirection: "column" }}>
      {/* Tint header */}
      <div style={{ height: 150, background: c.tint, position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(0,0,0,.35) 100%)" }} />
        <div style={{ position: "absolute", top: 13, left: 13, display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,.92)", padding: "5px 11px", borderRadius: 999, fontSize: 12, fontWeight: 600, color: "#2f4a33" }}>
          <span className="ms" style={{ fontSize: 15 }}>{c.typeIcon}</span>{c.type}
        </div>
        <div style={{ position: "absolute", top: 13, right: 13, fontSize: 11.5, fontWeight: 600, color: c.urgFg, background: c.urgBg, padding: "5px 10px", borderRadius: 999 }}>
          {c.urgLabel}
        </div>
        <div style={{ position: "absolute", bottom: 11, left: 13, fontSize: 10, color: "rgba(255,255,255,.85)", letterSpacing: ".05em" }}>
          {c.loc}
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: "17px 18px 19px", display: "flex", flexDirection: "column", flex: 1 }}>
        <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 20, fontWeight: 600, margin: "0 0 5px", lineHeight: 1.2 }}>{c.name}</h3>
        <div style={{ fontSize: 13, color: "#7c857d", marginBottom: 14 }}>by {c.org}</div>

        {/* Progress */}
        <div style={{ height: 8, background: "#eef1ec", borderRadius: 6, overflow: "hidden", marginTop: "auto" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: "#618764", borderRadius: 6 }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 9, fontSize: 13 }}>
          <span style={{ fontWeight: 600, color: "#2f4a33" }}>{fmt(c.raised)}</span>
          <span style={{ color: "#7c857d" }}>{pct}% of {fmt(c.target)}</span>
        </div>

        {/* Meta */}
        <div style={{ display: "flex", alignItems: "center", gap: 7, margin: "14px 0 16px", fontSize: 12.5, color: "#7c857d" }}>
          <span className="ms" style={{ fontSize: 16 }}>group</span>{c.donors.toLocaleString()} donors
          <span style={{ margin: "0 4px" }}>·</span>
          <span className="ms" style={{ fontSize: 16 }}>schedule</span>{c.days} days left
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 9 }}>
          <button
            onClick={() => navigate("/login")}
            style={{ flex: 1, border: "none", background: "#618764", color: "#fff", borderRadius: 10, padding: 11, font: "600 14px 'Hanken Grotesk'", cursor: "pointer" }}
          >
            Donate
          </button>
          <button
            onClick={() => navigate("/login")}
            style={{ border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", borderRadius: 10, padding: "11px 14px", font: "600 14px 'Hanken Grotesk'", cursor: "pointer" }}
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const navigate         = useNavigate();
  const [showBanner, setShowBanner] = useState(true);
  const [filterType, setFilterType] = useState("All");

  const filterChips = ["All", "Flood", "Landslide", "Cyclone", "Drought"];
  const filtered = filterType === "All"
    ? CAMPAIGNS
    : CAMPAIGNS.filter((c) => c.type === filterType);

  return (
    <div style={{ minHeight: "100vh", background: "#f6f7f4" }}>

      {/* ── 1. Critical Banner ── */}
      {showBanner && (
        <div style={{ background: "#3a2c26", color: "#f3e7e0", fontSize: 13.5, padding: "9px 22px", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, flexWrap: "wrap", position: "relative" }}>
          <span className="ms" style={{ fontSize: 18, color: "#e8a07c" }}>warning</span>
          <span><b style={{ fontWeight: 600 }}>Critical:</b> Ratnapura landslide families need urgent shelter &amp; medicine.</span>
          <Link to="/login" style={{ color: "#f6cdb6", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 2 }}>
            Donate now →
          </Link>
          <button
            onClick={() => setShowBanner(false)}
            style={{ position: "absolute", right: 16, background: "none", border: "none", color: "#f3e7e0", cursor: "pointer", fontSize: 18, lineHeight: 1, padding: "0 4px" }}
          >
            ×
          </button>
        </div>
      )}

      {/* ── 2. Sticky Nav ── */}
      <header style={{ position: "sticky", top: 0, zIndex: 40, background: "rgba(246,247,244,.88)", backdropFilter: "blur(12px)", borderBottom: "1px solid #e6e9e4" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "14px 28px", display: "flex", alignItems: "center", gap: 18 }}>
          <Logo />
          <nav style={{ display: "flex", alignItems: "center", gap: 36, fontSize: 14, color: "#46514a", fontWeight: 500, marginLeft: "auto" }}>
            {["Home", "Campaigns", "How it Works", "About Us"].map((l) => (
              <a key={l} href="#" style={{ cursor: "pointer", color: "#46514a", textDecoration: "none" }}
                onMouseEnter={(e) => e.target.style.color = "#618764"}
                onMouseLeave={(e) => e.target.style.color = "#46514a"}
              >{l}</a>
            ))}
          </nav>
          <div style={{ display: "flex", gap: 10, marginLeft: 24 }}>
            <button onClick={() => navigate("/login")} style={{ border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", borderRadius: 10, padding: "9px 16px", font: "600 14px 'Hanken Grotesk'", cursor: "pointer" }}>
              Login
            </button>
            <button onClick={() => navigate("/login")} style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 10, padding: "9px 18px", font: "600 14px 'Hanken Grotesk'", cursor: "pointer", boxShadow: "0 6px 16px -6px rgba(97,135,100,.7)" }}>
              Register
            </button>
          </div>
        </div>
      </header>

      {/* ── 3. Hero ── */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "60px 28px 46px", display: "grid", gridTemplateColumns: "1.02fr .98fr", gap: 56, alignItems: "center" }}>
        {/* Left */}
        <div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#e6efe6", color: "#3c5a40", fontSize: 12.5, fontWeight: 600, padding: "6px 13px", borderRadius: 999, marginBottom: 22 }}>
            <span className="ms" style={{ fontSize: 16 }}>verified</span> Verified disaster relief · Sri Lanka
          </div>
          <h1 style={{ fontFamily: "'Newsreader',serif", fontSize: 48, lineHeight: 1.04, letterSpacing: "-.02em", fontWeight: 600, margin: "0 0 20px", textWrap: "balance", color: "#1f2622" }}>
            Transparent Donations.<br />Stronger Communities.
          </h1>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: "#525d54", margin: "0 0 30px", maxWidth: 500 }}>
            Support verified relief campaigns and follow every rupee — from your gift to the family it reaches. Together we can rebuild lives.
          </p>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <button onClick={() => navigate("/login")} style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 12, padding: "15px 26px", font: "600 16px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 9, boxShadow: "0 10px 24px -8px rgba(97,135,100,.75)" }}>
              <span className="ms" style={{ fontSize: 20 }}>favorite</span>Donate now
            </button>
            <button onClick={() => navigate("/login")} style={{ border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", borderRadius: 12, padding: "15px 22px", font: "600 16px 'Hanken Grotesk'", cursor: "pointer" }}>
              View campaigns
            </button>
          </div>
          {/* Stats */}
          <div style={{ display: "flex", gap: 30, marginTop: 38 }}>
            {[{ val: "Rs 142M", label: "raised to date" }, { val: "86", label: "verified orgs" }, { val: "100%", label: "fund traceable" }].map((s, i, arr) => (
              <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 30 }}>
                <div>
                  <div style={{ fontFamily: "'Newsreader',serif", fontSize: 28, fontWeight: 600, color: "#2f4a33" }}>{s.val}</div>
                  <div style={{ fontSize: 13, color: "#7c857d" }}>{s.label}</div>
                </div>
                {i < arr.length - 1 && <div style={{ width: 1, height: 36, background: "#dde2dc" }} />}
              </div>
            ))}
          </div>
        </div>

        {/* Right — Hero visual */}
        <div style={{ position: "relative" }}>
          <div style={{ position: "relative", borderRadius: 24, overflow: "hidden", boxShadow: "0 30px 60px -28px rgba(50,70,52,.55)", aspectRatio: "4/5", background: "linear-gradient(150deg,#4a6b50,#8cae7f)", display: "flex", alignItems: "flex-end" }}>
            {/* Placeholder relief photo area */}
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12 }}>
              <span className="ms" style={{ fontSize: 56, color: "rgba(255,255,255,.35)" }}>photo_camera</span>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,.4)", fontWeight: 500 }}>Relief field photo</span>
            </div>

            {/* Campaign progress card overlay */}
            <div style={{ position: "absolute", left: 18, bottom: 18, right: 18, background: "rgba(255,255,255,.94)", backdropFilter: "blur(8px)", borderRadius: 16, padding: "15px 17px", pointerEvents: "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <span className="ms" style={{ fontSize: 20, color: "#618764" }}>flood</span>
                <span style={{ fontWeight: 600, fontSize: 14.5 }}>Kelani River Flood Relief</span>
                <span style={{ marginLeft: "auto", fontSize: 11.5, fontWeight: 600, color: "#a8482a", background: "#f7e7df", padding: "3px 9px", borderRadius: 999 }}>Critical</span>
              </div>
              <div style={{ height: 8, background: "#e8ece7", borderRadius: 6, overflow: "hidden" }}>
                <div style={{ width: "70%", height: "100%", background: "#618764", borderRadius: 6 }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12.5, color: "#5b665d" }}>
                <span><b style={{ color: "#2f4a33" }}>Rs 4.2M</b> raised</span>
                <span>70% of Rs 6M</span>
              </div>
            </div>
          </div>

          {/* Floating badge — Verified org */}
          <div className="animate-floaty" style={{ position: "absolute", top: -16, left: -18, background: "#fff", borderRadius: 14, padding: "12px 15px", boxShadow: "0 14px 30px -14px rgba(31,38,34,.4)", display: "flex", alignItems: "center", gap: 11 }}>
            <div style={{ width: 38, height: 38, borderRadius: 11, background: "#e6efe6", display: "grid", placeItems: "center" }}>
              <span className="ms" style={{ fontSize: 22, color: "#2f6b41" }}>verified_user</span>
            </div>
            <div style={{ lineHeight: 1.15 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#27302a" }}>Verified org</div>
              <div style={{ fontSize: 11.5, color: "#7c857d" }}>Sarvodaya</div>
            </div>
          </div>

          {/* Floating badge — Donors */}
          <div className="animate-floaty-delay" style={{ position: "absolute", bottom: 64, right: -18, background: "#fff", borderRadius: 14, padding: "12px 15px", boxShadow: "0 14px 30px -14px rgba(31,38,34,.4)", display: "flex", alignItems: "center", gap: 11 }}>
            <div style={{ width: 38, height: 38, borderRadius: 11, background: "#eef2f4", display: "grid", placeItems: "center" }}>
              <span className="ms" style={{ fontSize: 22, color: "#2f5a6b" }}>group</span>
            </div>
            <div style={{ lineHeight: 1.15 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#27302a" }}>1,840 donors</div>
              <div style={{ fontSize: 11.5, color: "#7c857d" }}>this campaign</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. Impact Band ── */}
      <section style={{ maxWidth: 1200, margin: "18px auto 0", padding: "0 28px" }}>
        <div style={{ background: "#212a24", borderRadius: 20, padding: "30px 36px", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 24, color: "#fff" }}>
          {[
            { val: "Rs 142M", label: "Total donations" },
            { val: "38",      label: "Active campaigns" },
            { val: "12,400",  label: "Donors" },
            { val: "1,920",   label: "Volunteers" },
          ].map((s) => (
            <div key={s.label}>
              <div style={{ fontFamily: "'Newsreader',serif", fontSize: 34, fontWeight: 600 }}>{s.val}</div>
              <div style={{ fontSize: 13.5, color: "#a9b4aa", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 5. Active Campaigns ── */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "62px 28px 20px" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 20, marginBottom: 24, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase", color: "#618764", marginBottom: 8 }}>Active relief campaigns</div>
            <h2 style={{ fontFamily: "'Newsreader',serif", fontSize: 36, fontWeight: 600, letterSpacing: "-.02em", margin: 0 }}>Where help is needed now</h2>
          </div>
          {/* Filter chips */}
          <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
            {filterChips.map((chip) => {
              const active = filterType === chip;
              return (
                <button
                  key={chip}
                  onClick={() => setFilterType(chip)}
                  style={{
                    border: `1px solid ${active ? "#618764" : "#cdd5cd"}`,
                    background: active ? "#618764" : "#fff",
                    color: active ? "#fff" : "#46514a",
                    borderRadius: 999, padding: "8px 15px",
                    font: "600 13px 'Hanken Grotesk'", cursor: "pointer",
                  }}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 22 }}>
          {filtered.map((c) => <CampaignCard key={c.id} c={c} />)}
        </div>
      </section>

      {/* ── 6. How It Works ── */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "62px 28px" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase", color: "#618764", marginBottom: 8 }}>How it works</div>
          <h2 style={{ fontFamily: "'Newsreader',serif", fontSize: 36, fontWeight: 600, letterSpacing: "-.02em", margin: 0 }}>Give once. Follow it the whole way.</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }}>
          {STEPS.map((s) => (
            <div key={s.h} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 18, padding: "30px 26px" }}>
              <div style={{ width: 54, height: 54, borderRadius: 15, background: "#e6efe6", display: "grid", placeItems: "center", marginBottom: 18 }}>
                <span className="ms" style={{ fontSize: 28, color: "#3c5a40" }}>{s.icon}</span>
              </div>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 22, fontWeight: 600, margin: "0 0 9px" }}>{s.h}</h3>
              <p style={{ fontSize: 14.5, lineHeight: 1.6, color: "#5b665d", margin: 0 }}>{s.p}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 7. Field Photos Gallery ── */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "30px 28px 62px" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 20, marginBottom: 26, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase", color: "#618764", marginBottom: 8 }}>From the ground</div>
            <h2 style={{ fontFamily: "'Newsreader',serif", fontSize: 36, fontWeight: 600, letterSpacing: "-.02em", margin: 0 }}>Real relief, documented</h2>
            <p style={{ fontSize: 15.5, color: "#6b756d", margin: "10px 0 0", maxWidth: 540 }}>
              Field photos uploaded by verified organisations — so donors see exactly where their help landed.
            </p>
          </div>
          <button onClick={() => navigate("/login")} style={{ border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", borderRadius: 11, padding: "11px 18px", font: "600 14px 'Hanken Grotesk'", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap" }}>
            <span className="ms" style={{ fontSize: 18 }}>photo_library</span>View all updates
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gridAutoRows: 188, gap: 14 }}>
          {GALLERY.map((g, i) => (
            <div
              key={i}
              style={{ position: "relative", borderRadius: 16, overflow: "hidden", gridColumn: `span ${g.colSpan}`, gridRow: `span ${g.rowSpan}`, background: g.tint, boxShadow: "0 2px 6px rgba(31,38,34,.06)" }}
            >
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(18,26,20,.78) 100%)", pointerEvents: "none" }} />
              {/* Category pill */}
              <div style={{ position: "absolute", top: 12, left: 12, display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,.92)", padding: "4px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 600, color: "#2f4a33", pointerEvents: "none" }}>
                <span className="ms" style={{ fontSize: 14 }}>{g.icon}</span>{g.tag}
              </div>
              {/* Caption */}
              <div style={{ position: "absolute", left: 14, right: 14, bottom: 13, color: "#fff", pointerEvents: "none" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "rgba(255,255,255,.85)", marginBottom: 3 }}>
                  <span className="ms" style={{ fontSize: 14 }}>location_on</span>{g.loc}
                </div>
                <div style={{ fontWeight: 600, fontSize: g.colSpan > 1 ? 15 : 13, lineHeight: 1.25 }}>{g.caption}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 8. Transparency + Map ── */}
      <section style={{ background: "#eef1ec", borderTop: "1px solid #e2e6df", borderBottom: "1px solid #e2e6df" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "64px 28px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 52, alignItems: "center" }}>
          {/* Left */}
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase", color: "#618764", marginBottom: 10 }}>Full transparency</div>
            <h2 style={{ fontFamily: "'Newsreader',serif", fontSize: 34, fontWeight: 600, letterSpacing: "-.02em", margin: "0 0 16px", lineHeight: 1.15 }}>Every rupee, accounted for.</h2>
            <p style={{ fontSize: 16, lineHeight: 1.65, color: "#525d54", margin: "0 0 22px" }}>
              Donors see exactly which zone and organisation received their funds, what was purchased, and the families it reached — backed by field photos and a live progress bar.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                { icon: "account_tree", h: "Donation-to-disbursement timeline", p: "Track each stage from payment to delivery." },
                { icon: "inventory",    h: "Itemised fund-usage logs",           p: '"1,200kg rice distributed to 80 families."' },
                { icon: "verified_user",h: "Verified organisations only",         p: "Document checks & fraud monitoring on every campaign." },
              ].map((f) => (
                <div key={f.h} style={{ display: "flex", gap: 13, alignItems: "flex-start" }}>
                  <span className="ms" style={{ fontSize: 22, color: "#618764" }}>{f.icon}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{f.h}</div>
                    <div style={{ fontSize: 13.5, color: "#6b756d" }}>{f.p}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Stylized map */}
          <div style={{ background: "#fff", border: "1px solid #e2e6df", borderRadius: 20, padding: 8, boxShadow: "0 24px 50px -28px rgba(50,70,52,.4)" }}>
            <div style={{ borderRadius: 14, overflow: "hidden" }}>
              <div style={{ background: "#212a24", color: "#fff", padding: "14px 18px", display: "flex", alignItems: "center", gap: 9 }}>
                <span className="ms" style={{ fontSize: 18, color: "#9ec3a2" }}>map</span>
                <span style={{ fontWeight: 600, fontSize: 14.5 }}>Live disaster map · Sri Lanka</span>
                <span style={{ marginLeft: "auto", fontSize: 11.5, color: "#a9b4aa" }}>9 active zones</span>
              </div>
              <div style={{ position: "relative", height: 340, background: "radial-gradient(120% 80% at 40% 30%,#dfe8da 0%,#cdd9c8 60%,#bcccb8 100%)" }}>
                {/* Island shape */}
                <div style={{ position: "absolute", left: "30%", top: "8%", width: "42%", height: "84%", background: "linear-gradient(160deg,#a9c4a0,#86a87e)", borderRadius: "48% 52% 46% 54%/40% 38% 62% 60%", boxShadow: "inset 0 0 30px rgba(60,90,64,.25)" }} />
                {/* Pins */}
                {MAP_PINS.map((p, i) => (
                  <div key={i} style={{ position: "absolute", left: p.left, top: p.top, transform: "translate(-50%,-50%)" }}>
                    <div style={{ width: p.size, height: p.size, background: p.sev, border: "2px solid #fff", borderRadius: "50%", boxShadow: "0 2px 6px rgba(0,0,0,.25)" }} />
                  </div>
                ))}
                {/* Legend */}
                <div style={{ position: "absolute", left: 14, bottom: 14, background: "rgba(255,255,255,.94)", borderRadius: 10, padding: "9px 12px", fontSize: 11.5, display: "flex", gap: 14 }}>
                  {[{ color: "#a8482a", label: "Critical" }, { color: "#9a7423", label: "High" }, { color: "#46714b", label: "Stable" }].map((l) => (
                    <span key={l.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ width: 9, height: 9, borderRadius: "50%", background: l.color, display: "inline-block" }} />
                      {l.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 9. Role CTAs ── */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "64px 28px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          <div style={{ background: "linear-gradient(135deg,#2f4a33,#4a6b50)", borderRadius: 20, padding: "38px 36px", color: "#fff" }}>
            <span className="ms" style={{ fontSize: 34, color: "#bcd9bf" }}>corporate_fare</span>
            <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 26, fontWeight: 600, margin: "14px 0 10px" }}>Run relief? Register your organisation.</h3>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: "#d7e3d6", margin: "0 0 22px" }}>
              Post campaigns, log shortages, coordinate volunteers and report fund usage — once verified by our team.
            </p>
            <button onClick={() => navigate("/login")} style={{ border: "none", background: "#fff", color: "#2f4a33", borderRadius: 10, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer" }}>
              Register organisation →
            </button>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 20, padding: "38px 36px" }}>
            <span className="ms" style={{ fontSize: 34, color: "#618764" }}>diversity_3</span>
            <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 26, fontWeight: 600, margin: "14px 0 10px", color: "#1f2622" }}>Have time to give? Volunteer.</h3>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: "#5b665d", margin: "0 0 22px" }}>
              Register your skills and availability, get matched to tasks near you, and log your hours on the ground.
            </p>
            <button onClick={() => navigate("/login")} style={{ border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", borderRadius: 10, padding: "12px 20px", font: "600 14.5px 'Hanken Grotesk'", cursor: "pointer" }}>
              Become a volunteer →
            </button>
          </div>
        </div>
      </section>

      {/* ── 10. Footer ── */}
      <footer style={{ background: "#212a24", color: "#cdd6cc" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "54px 28px 30px", display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr 1fr", gap: 30 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 14 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "#618764", display: "grid", placeItems: "center" }}>
                <span className="ms text-white" style={{ fontSize: 18 }}>volunteer_activism</span>
              </div>
              <div style={{ fontFamily: "'Newsreader',serif", fontSize: 19, fontWeight: 600, color: "#fff" }}>Saviya</div>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.6, maxWidth: 280, margin: "0 0 14px" }}>
              Sri Lanka's transparent disaster relief network — connecting donors, organisations and volunteers.
            </p>
            <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12.5, color: "#9aa69b" }}>
              <span className="ms" style={{ fontSize: 16 }}>language</span>Available in English &amp; සිංහල
            </div>
          </div>
          {[
            { heading: "Platform",     links: ["Campaigns", "Transparency", "Disaster map", "About Us"] },
            { heading: "Get involved", links: ["Donate", "Register org", "Volunteer"] },
            { heading: "Trust",        links: ["Security", "Verification", "Reports"] },
          ].map((col) => (
            <div key={col.heading}>
              <div style={{ fontWeight: 600, color: "#fff", fontSize: 14, marginBottom: 13 }}>{col.heading}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 9, fontSize: 13.5 }}>
                {col.links.map((l) => (
                  <a key={l} onClick={() => navigate("/login")} style={{ cursor: "pointer", color: "#cdd6cc", textDecoration: "none" }}
                    onMouseEnter={(e) => e.target.style.color = "#fff"}
                    onMouseLeave={(e) => e.target.style.color = "#cdd6cc"}
                  >{l}</a>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{ borderTop: "1px solid #344036", padding: "18px 28px", textAlign: "center", fontSize: 12.5, color: "#8a958b" }}>
          © 2026 Saviya Relief Network · Colombo, Sri Lanka · Secured by Stripe &amp; PayPal
        </div>
      </footer>

    </div>
  );
}
