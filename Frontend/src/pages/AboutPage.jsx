import { useNavigate } from "react-router-dom";
import PublicLayout from "../components/layout/PublicLayout.jsx";

const STATS = [
  { val: "Rs 142M", label: "Total donations" },
  { val: "38",      label: "Active campaigns" },
  { val: "12,400",  label: "Donors" },
  { val: "1,920",   label: "Volunteers" },
];

const VALUES = [
  { icon: "verified_user", h: "Verification first",  p: "Every organisation is document-checked before it can post a campaign or receive a rupee." },
  { icon: "account_tree",  h: "Radical transparency", p: "Donors see itemised fund-usage logs and a live donation-to-disbursement timeline for every campaign." },
  { icon: "diversity_3",   h: "Community-powered",    p: "Volunteers on the ground turn donations into delivered relief — food, medicine, shelter, and rebuilding." },
  { icon: "policy",        h: "Active fraud monitoring", p: "Suspicious activity is flagged and reviewed by our team before it can affect real donors." },
];

const TRUST_FEATURES = [
  { icon: "account_tree", h: "Donation-to-disbursement timeline", p: "Track each stage from payment to delivery." },
  { icon: "inventory",    h: "Itemised fund-usage logs",           p: '"1,200kg rice distributed to 80 families."' },
  { icon: "verified_user",h: "Verified organisations only",         p: "Document checks & fraud monitoring on every campaign." },
];

function SectionHeader({ eyebrow, title, subtitle, light = false }) {
  return (
    <div style={{ textAlign: "center", marginBottom: 36 }}>
      <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase", color: light ? "#9ec3a2" : "#618764", marginBottom: 8 }}>{eyebrow}</div>
      <h2 style={{ fontFamily: "'Newsreader',serif", fontSize: 32, fontWeight: 600, letterSpacing: "-.02em", margin: "0 0 10px", color: light ? "#fff" : "#1f2622" }}>{title}</h2>
      {subtitle && <p style={{ fontSize: 15.5, lineHeight: 1.6, color: light ? "#d7e3d6" : "#6b756d", margin: "0 auto", maxWidth: 560 }}>{subtitle}</p>}
    </div>
  );
}

export default function AboutPage() {
  const navigate = useNavigate();

  return (
    <PublicLayout>
      {/* Hero */}
      <section style={{ maxWidth: 900, margin: "0 auto", padding: "60px 28px 10px", textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#e6efe6", color: "#3c5a40", fontSize: 12.5, fontWeight: 600, padding: "6px 13px", borderRadius: 999, marginBottom: 22 }}>
          <span className="ms" style={{ fontSize: 16 }}>volunteer_activism</span> About Saviya
        </div>
        <h1 style={{ fontFamily: "'Newsreader',serif", fontSize: 44, lineHeight: 1.1, letterSpacing: "-.02em", fontWeight: 600, margin: "0 0 18px", color: "#1f2622" }}>
          Built so every rupee is accounted for.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: "#525d54", margin: "0 auto", maxWidth: 640 }}>
          Saviya is Sri Lanka's transparent disaster relief network — connecting donors, verified organisations and volunteers so help reaches the people who need it, with a paper trail every step of the way.
        </p>
      </section>

      {/* Impact band */}
      <section style={{ maxWidth: 1200, margin: "40px auto 0", padding: "0 28px" }}>
        <div style={{ background: "#212a24", borderRadius: 20, padding: "30px 36px", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 24, color: "#fff" }}>
          {STATS.map((s) => (
            <div key={s.label}>
              <div style={{ fontFamily: "'Newsreader',serif", fontSize: 34, fontWeight: 600 }}>{s.val}</div>
              <div style={{ fontSize: 13.5, color: "#a9b4aa", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Story */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "62px 28px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 52, alignItems: "center" }}>
        <div style={{ position: "relative", borderRadius: 24, overflow: "hidden", aspectRatio: "4/3", background: "linear-gradient(150deg,#4a6b50,#8cae7f)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="ms" style={{ fontSize: 56, color: "rgba(255,255,255,.35)" }}>flag</span>
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase", color: "#618764", marginBottom: 10 }}>Our story</div>
          <h2 style={{ fontFamily: "'Newsreader',serif", fontSize: 30, fontWeight: 600, letterSpacing: "-.02em", margin: "0 0 16px", lineHeight: 1.2 }}>
            Relief donations shouldn't be a leap of faith.
          </h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.7, color: "#525d54", margin: "0 0 14px" }}>
            After repeated flood, landslide and drought emergencies across Sri Lanka, donors kept asking the same question: did my donation actually reach anyone? Relief organisations, in turn, struggled to prove it — juggling spreadsheets, phone calls and paper receipts under pressure.
          </p>
          <p style={{ fontSize: 15.5, lineHeight: 1.7, color: "#525d54", margin: 0 }}>
            Saviya was built to close that gap — one platform where donors, verified organisations, volunteers and platform admins all see the same source of truth, from the first rupee donated to the last item delivered.
          </p>
        </div>
      </section>

      {/* Values */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "20px 28px 62px" }}>
        <SectionHeader eyebrow="What we stand for" title="Our values" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20 }}>
          {VALUES.map((v) => (
            <div key={v.h} style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 18, padding: "26px 22px" }}>
              <div style={{ width: 48, height: 48, borderRadius: 13, background: "#e6efe6", display: "grid", placeItems: "center", marginBottom: 16 }}>
                <span className="ms" style={{ fontSize: 24, color: "#3c5a40" }}>{v.icon}</span>
              </div>
              <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "0 0 8px" }}>{v.h}</h3>
              <p style={{ fontSize: 13.5, lineHeight: 1.6, color: "#5b665d", margin: 0 }}>{v.p}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust & security */}
      <section style={{ background: "#212a24", color: "#fff" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "62px 28px" }}>
          <SectionHeader eyebrow="Trust & security" title="How we keep donors safe" light
            subtitle="Every campaign on Saviya carries the same guarantees." />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }}>
            {TRUST_FEATURES.map((f) => (
              <div key={f.h} style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 16, padding: "24px 22px" }}>
                <span className="ms" style={{ fontSize: 26, color: "#9ec3a2" }}>{f.icon}</span>
                <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 18, fontWeight: 600, margin: "14px 0 8px" }}>{f.h}</h3>
                <p style={{ fontSize: 13.5, lineHeight: 1.6, color: "#c3ccc2", margin: 0 }}>{f.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "70px 28px" }}>
        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 20, padding: "44px 40px", textAlign: "center" }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 28, fontWeight: 600, margin: "0 0 12px", color: "#1f2622" }}>Join the network</h3>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: "#6b756d", margin: "0 0 24px", maxWidth: 480, marginLeft: "auto", marginRight: "auto" }}>
            Donate, register your organisation, or volunteer — every role helps close the gap between a gift and the family it reaches.
          </p>
          <button onClick={() => navigate("/login")} style={{ border: "none", background: "#618764", color: "#fff", borderRadius: 11, padding: "13px 26px", font: "600 15px 'Hanken Grotesk'", cursor: "pointer", boxShadow: "0 10px 24px -10px rgba(97,135,100,.7)" }}>
            Get started →
          </button>
        </div>
      </section>
    </PublicLayout>
  );
}
