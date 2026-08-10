import { useNavigate } from "react-router-dom";
import PublicLayout from "../components/layout/PublicLayout.jsx";

const DONOR_STEPS = [
  { icon: "search",        h: "Choose a campaign",  p: "Browse verified relief campaigns by disaster type, district or urgency — every organisation on Saviya is document-checked before it can post." },
  { icon: "favorite",      h: "Donate securely",    p: "Give cash or in-kind (food, medicine, clothes). Cash payments run through Stripe and PayPal; in-kind gifts are dropped off or picked up from a relief centre." },
  { icon: "account_tree",  h: "Track every rupee",  p: "Follow your donation from payment through procurement to the family it reached — with itemised fund-usage logs and field photos." },
];

const ORG_STEPS = [
  { icon: "fact_check",   h: "Register & get verified",  p: "Submit your registration number and contact details. Our team verifies your organisation, usually within 48 hours, before you can post campaigns." },
  { icon: "campaign",     h: "Post campaigns & needs",   p: "Create a campaign with a target amount, deadline and the types of relief needed. Log item shortages so donors and volunteers know exactly what's short." },
  { icon: "summarize",    h: "Report fund usage",        p: "Log how funds were spent against each campaign, stage by stage, so every donor can see their money reach the ground." },
];

const VOL_STEPS = [
  { icon: "diversity_3",  h: "Register your skills",     p: "Sign up with your district, availability and skills — medical, logistics, translation, construction and more." },
  { icon: "task_alt",     h: "Get matched to tasks",     p: "Organisations assign you to tasks near you based on your skills. Check in when you arrive on-site." },
  { icon: "schedule",     h: "Log your hours",           p: "Mark tasks complete and log hours worked, building a verified record of your on-the-ground contribution." },
];

function StepGrid({ steps }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }}>
      {steps.map((s, i) => (
        <div key={s.h} style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 18, padding: "28px 24px", position: "relative" }}>
          <div style={{ position: "absolute", top: 22, right: 24, fontFamily: "'Newsreader',serif", fontSize: 15, fontWeight: 600, color: "#D8E0E7" }}>0{i + 1}</div>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: "#E7F1F6", display: "grid", placeItems: "center", marginBottom: 18 }}>
            <span className="ms" style={{ fontSize: 26, color: "#5B825E" }}>{s.icon}</span>
          </div>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 20, fontWeight: 600, margin: "0 0 8px" }}>{s.h}</h3>
          <p style={{ fontSize: 14, lineHeight: 1.6, color: "#526273", margin: 0 }}>{s.p}</p>
        </div>
      ))}
    </div>
  );
}

function SectionHeader({ eyebrow, title, subtitle }) {
  return (
    <div style={{ textAlign: "center", marginBottom: 36 }}>
      <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase", color: "#146C94", marginBottom: 8 }}>{eyebrow}</div>
      <h2 style={{ fontFamily: "'Newsreader',serif", fontSize: 32, fontWeight: 600, letterSpacing: "-.02em", margin: "0 0 10px", color: "#1F2937" }}>{title}</h2>
      {subtitle && <p style={{ fontSize: 15.5, lineHeight: 1.6, color: "#526273", margin: "0 auto", maxWidth: 560 }}>{subtitle}</p>}
    </div>
  );
}

const FAQS = [
  { q: "How do I know an organisation is legitimate?", a: "Every organisation must submit a registration number and supporting documents. Our team reviews and verifies them before the account can post campaigns — you'll see a verified badge on approved orgs." },
  { q: "What happens to in-kind donations like food or medicine?", a: "You choose to drop them off at a nearby collection centre or request a pickup. The organisation logs receipt and includes it in their fund-usage report." },
  { q: "Can I see exactly how my donation was spent?", a: "Yes. Every campaign has a fund-usage log and a donation-to-disbursement timeline showing what was purchased, where, and for how many families." },
  { q: "How long does organisation verification take?", a: "Usually within 48 hours of submitting your registration documents." },
];

function Faq({ f }) {
  return (
    <details style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 14, padding: "16px 20px" }}>
      <summary style={{ cursor: "pointer", fontWeight: 600, fontSize: 15, color: "#1F2937", listStyle: "none" }}>{f.q}</summary>
      <p style={{ fontSize: 14, lineHeight: 1.6, color: "#526273", margin: "10px 0 0" }}>{f.a}</p>
    </details>
  );
}

export default function HowItWorksPage() {
  const navigate = useNavigate();

  return (
    <PublicLayout>
      {/* Hero */}
      <section style={{ maxWidth: 900, margin: "0 auto", padding: "60px 28px 10px", textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#E7F1F6", color: "#5B825E", fontSize: 12.5, fontWeight: 600, padding: "6px 13px", borderRadius: 999, marginBottom: 22 }}>
          <span className="ms" style={{ fontSize: 16 }}>help</span> How Saviya works
        </div>
        <h1 style={{ fontFamily: "'Newsreader',serif", fontSize: 44, lineHeight: 1.1, letterSpacing: "-.02em", fontWeight: 600, margin: "0 0 18px", color: "#1F2937" }}>
          Give once. Follow it the whole way.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: "#526273", margin: "0 auto", maxWidth: 640 }}>
          Saviya connects donors, verified organisations and volunteers on one transparent platform — here's what each role actually does.
        </p>
      </section>

      {/* Donors */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "50px 28px 20px" }}>
        <SectionHeader eyebrow="For donors" title="Donate with confidence" subtitle="Cash or in-kind, every gift is tracked from payment to delivery." />
        <StepGrid steps={DONOR_STEPS} />
      </section>

      {/* Organisations */}
      <section style={{ background: "#F4F7F9", borderTop: "1px solid #D8E0E7", borderBottom: "1px solid #D8E0E7" }}>
        <section style={{ maxWidth: 1200, margin: "0 auto", padding: "62px 28px" }}>
          <SectionHeader eyebrow="For organisations" title="Coordinate relief, transparently" subtitle="Get verified, then post campaigns and report exactly how funds are used." />
          <StepGrid steps={ORG_STEPS} />
        </section>
      </section>

      {/* Volunteers */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "62px 28px 20px" }}>
        <SectionHeader eyebrow="For volunteers" title="Put your skills to work" subtitle="Get matched to tasks near you and build a verified record of your impact." />
        <StepGrid steps={VOL_STEPS} />
      </section>

      {/* FAQ */}
      <section style={{ maxWidth: 800, margin: "0 auto", padding: "62px 28px 70px" }}>
        <SectionHeader eyebrow="Questions" title="Frequently asked" />
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {FAQS.map((f) => <Faq key={f.q} f={f} />)}
        </div>
      </section>

      {/* CTA band */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "0 28px 70px" }}>
        <div style={{ background: "linear-gradient(135deg,#0A2947,#5B825E)", borderRadius: 20, padding: "44px 40px", color: "#fff", textAlign: "center" }}>
          <h3 style={{ fontFamily: "'Newsreader',serif", fontSize: 28, fontWeight: 600, margin: "0 0 12px" }}>Ready to help?</h3>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: "#E8F3EE", margin: "0 0 24px", maxWidth: 480, marginLeft: "auto", marginRight: "auto" }}>
            Whether you want to donate, coordinate relief, or volunteer on the ground — it starts with one account.
          </p>
          <button onClick={() => navigate("/login")} style={{ border: "none", background: "#fff", color: "#0A2947", borderRadius: 11, padding: "13px 26px", font: "600 15px 'Hanken Grotesk'", cursor: "pointer" }}>
            Get started →
          </button>
        </div>
      </section>
    </PublicLayout>
  );
}
