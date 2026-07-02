import { Link } from "react-router-dom";

export default function RegistrationPendingPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "#f6f7f4", padding: 20 }}
    >
      <div style={{ maxWidth: 480, width: "100%", textAlign: "center" }}>
        {/* Icon */}
        <div
          style={{ width: 80, height: 80, borderRadius: "50%", background: "#f4ecd6", display: "grid", placeItems: "center", margin: "0 auto 24px" }}
        >
          <span className="ms" style={{ fontSize: 42, color: "#9a7423" }}>hourglass_top</span>
        </div>

        <h1 style={{ fontFamily: "'Newsreader',serif", fontSize: 30, fontWeight: 600, margin: "0 0 10px" }}>
          Registration submitted
        </h1>
        <p style={{ fontSize: 15, color: "#6b756d", lineHeight: 1.65, margin: "0 0 28px" }}>
          Your registration is pending admin review. We'll verify your details and send you an email once your account is approved — usually within 48 hours.
        </p>

        {/* Steps */}
        <div
          style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 16, padding: "20px 24px", marginBottom: 28, textAlign: "left" }}
        >
          {[
            { icon: "check_circle", color: "#618764", label: "Registration submitted",   sub: "We received your details" },
            { icon: "pending",      color: "#9a7423", label: "Admin review in progress", sub: "Usually within 48 hours" },
            { icon: "mail",         color: "#8a948b", label: "Email notification",        sub: "We'll email you when approved" },
            { icon: "login",        color: "#8a948b", label: "Log in and get started",    sub: "Access your dashboard" },
          ].map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: i < 3 ? 14 : 0 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span className="ms" style={{ fontSize: 22, color: step.color }}>{step.icon}</span>
                {i < 3 && <div style={{ width: 1.5, height: 18, background: "#e6e9e4", margin: "4px 0" }} />}
              </div>
              <div style={{ paddingTop: 2 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: "#27302a" }}>{step.label}</div>
                <div style={{ fontSize: 12.5, color: "#8a948b", marginTop: 1 }}>{step.sub}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <Link
            to="/"
            style={{ padding: "12px 22px", borderRadius: 11, border: "1px solid #cdd5cd", background: "#fff", color: "#27302a", font: "600 14px 'Hanken Grotesk'", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 7 }}
          >
            <span className="ms" style={{ fontSize: 17 }}>home</span>Back to home
          </Link>
          <Link
            to="/login"
            style={{ padding: "12px 22px", borderRadius: 11, border: "none", background: "#618764", color: "#fff", font: "600 14px 'Hanken Grotesk'", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 7 }}
          >
            <span className="ms" style={{ fontSize: 17 }}>login</span>Try logging in
          </Link>
        </div>

        <p style={{ fontSize: 12.5, color: "#9aa39b", marginTop: 22 }}>
          Questions? Email us at{" "}
          <a href="mailto:support@saviya.lk" style={{ color: "#618764", textDecoration: "none" }}>
            support@saviya.lk
          </a>
        </p>
      </div>
    </div>
  );
}
