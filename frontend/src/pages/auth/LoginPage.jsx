import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext.jsx";
import Input from "../../components/ui/Input.jsx";
import logo from "../../assets/logo/saviya logo1.png";

const ROLES = [
  { id: "donor",        label: "Donor",        icon: "favorite",        desc: "Donate & track impact" },
  { id: "organisation", label: "Organisation",  icon: "corporate_fare",  desc: "Post campaigns & coordinate" },
  { id: "volunteer",    label: "Volunteer",     icon: "diversity_3",     desc: "Go to the ground" },
];

const ROLE_PANEL = {
  donor: {
    heading: "Give with confidence. Track every rupee.",
    body: "Browse active disaster campaigns, donate via PayPal, Stripe, or bank transfer, and follow your funds all the way to the families they helped — with field photos and usage logs.",
    kpis: [
      { val: "Rs 142M+", label: "total raised" },
      { val: "100%",     label: "fund traceable" },
      { val: "1,200+",   label: "active donors" },
    ],
  },
  organisation: {
    heading: "Post campaigns. Coordinate aid.",
    body: "Register your NGO, get verified in under 48 hours, post disaster campaigns, receive donations, log how every rupee was spent, and assign volunteers to field tasks.",
    kpis: [
      { val: "86",  label: "verified orgs" },
      { val: "38",  label: "active campaigns" },
      { val: "48h", label: "avg. verification" },
    ],
  },
  volunteer: {
    heading: "Show up. Make a difference.",
    body: "Register your skills and availability. Organisations find you, assign field tasks, and you check in on-site and log your hours — all tracked through the app.",
    kpis: [
      { val: "156",    label: "volunteers" },
      { val: "2,400+", label: "hours logged" },
      { val: "34",     label: "tasks this month" },
    ],
  },
};

const SKILLS = ["Medical", "Rescue", "Logistics", "Translation", "Coordination", "IT", "Construction", "Teaching", "Cooking", "Driving"];
const AVAILABILITY = ["Weekdays", "Weekends", "Evenings", "Full-time", "Emergency only"];
const DISTRICTS = [
  "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya",
  "Galle", "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar",
  "Vavuniya", "Mullaitivu", "Batticaloa", "Ampara", "Trincomalee",
  "Kurunegala", "Puttalam", "Anuradhapura", "Polonnaruwa", "Badulla",
  "Monaragala", "Ratnapura", "Kegalle",
];

const DASHBOARD = {
  donor: "/app/donor/dashboard",
  organisation: "/app/org/dashboard",
  volunteer: "/app/vol/dashboard",
};

const SUBMIT_LABEL = {
  login: { donor: "Log in", organisation: "Log in", volunteer: "Log in" },
  register: {
    donor: "Create donor account",
    organisation: "Submit for verification",
    volunteer: "Join as volunteer",
  },
};

function Chip({ label, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-3 py-[7px] rounded-full text-[12.5px] font-semibold border-[1.5px] transition-colors duration-150"
      style={{
        border: selected ? "1.5px solid #146C94" : "1.5px solid #D8E0E7",
        background: selected ? "#E7F1F6" : "#fff",
        color: selected ? "#0A2947" : "#526273",
      }}
    >
      {label}
    </button>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, register: registerUser } = useAuth();

  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("donor");
  const [skills, setSkills] = useState([]);
  const [avail, setAvail] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [docFileName, setDocFileName] = useState("");
  const docInputRef = useRef(null);

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm();

  const toggleMode = (m) => { setMode(m); reset(); };
  const toggleChip = (arr, setArr, val) =>
    setArr((prev) => prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      let user;
      if (mode === "login") {
        user = await login({ email: data.email, password: data.password });
        toast.success(user.loginMessage || "Welcome back!");
        navigate(DASHBOARD[user.role]);
      } else {
        if (data.confirm !== undefined && data.password !== data.confirm) {
          toast.error("Passwords do not match");
          setSubmitting(false);
          return;
        }
        // Organisations must upload verification document
        if (role === "organisation" && !docFileName) {
          toast.error("Verification document is required");
          setSubmitting(false);
          return;
        }
        const derivedName =
          role === "organisation" ? (data.contactPerson || data.orgName) : data.name;
        const payload = {
          ...data,
          role,
          name: derivedName,
          skills,
          availability: avail,
          documents: role === "organisation" && docFileName ? [docFileName] : [],
        };
        delete payload.confirm;
        user = await registerUser(payload);

        if (role === "donor") {
          // Donors are auto-approved — go straight to dashboard
          toast.success("Welcome! Your account is ready.");
          navigate(DASHBOARD[user.role]);
        } else {
          // Volunteers and orgs need admin approval — show pending screen
          toast.success("Registration submitted! We'll review it shortly.");
          navigate("/registration-pending");
        }
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Something went wrong";
      if (err.response?.data?.pendingApproval) {
        toast(msg, { icon: "⏳", duration: 5000 });
      } else {
        toast.error(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid" style={{ gridTemplateColumns: "1.05fr 1fr" }}>

      {/* Left brand panel*/}
      <div
        className="text-white flex flex-col relative overflow-hidden"
        style={{
          background: "linear-gradient(155deg,#0A2947 0%,#46684b 60%,#5d8060 100%)",
          padding: "48px 56px",
        }}
      >
        {/* subtle grid pattern */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "repeating-linear-gradient(125deg,rgba(255,255,255,.04) 0 2px,transparent 2px 30px)" }}
        />

        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 relative z-10 w-fit">
          <img
            src={logo}
            alt="Saviya"
            className="w-10 h-10 rounded-[11px]"
            style={{ objectFit: "cover", boxShadow: "0 4px 12px -4px rgba(20,108,148,.6)" }}
          />
          <div style={{ lineHeight: 1.1 }}>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 20, fontWeight: 600 }}>Saviya</div>
            <div style={{ fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: "#D8E0E7", fontWeight: 600 }}>
              Relief Network
            </div>
          </div>
        </Link>

        {/* Bottom content — changes per selected role */}
        <div className="mt-auto relative z-10">
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: ".14em", textTransform: "uppercase", color: "#7a9e7e", marginBottom: 10 }}>
            {role === "donor" ? "For donors" : role === "organisation" ? "For organisations" : "For volunteers"}
          </div>
          <h2
            key={role + "-heading"}
            style={{ fontFamily: "'Newsreader',serif", fontSize: 32, fontWeight: 600, lineHeight: 1.18, margin: "0 0 14px", textWrap: "balance" }}
          >
            {ROLE_PANEL[role].heading}
          </h2>
          <p
            key={role + "-body"}
            style={{ fontSize: 14.5, lineHeight: 1.65, color: "#c8d9c8", margin: "0 0 28px", maxWidth: 400 }}
          >
            {ROLE_PANEL[role].body}
          </p>
          <div className="flex gap-6">
            {ROLE_PANEL[role].kpis.map((s) => (
              <div key={s.label}>
                <div style={{ fontFamily: "'Newsreader',serif", fontSize: 24, fontWeight: 600 }}>{s.val}</div>
                <div style={{ fontSize: 12, color: "#9ab89d" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel*/}
      <div
        className="flex items-start justify-center overflow-y-auto"
        style={{ padding: "46px 40px", background: "#F4F7F9", maxHeight: "100vh" }}
      >
        <div style={{ width: 440, maxWidth: "100%" }}>

          {/* Mode tabs */}
          <div
            className="flex gap-1 p-1 mb-6 rounded-[13px]"
            style={{ background: "#F4F7F9" }}
          >
            {["login", "register"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => toggleMode(m)}
                className="flex-1 rounded-[10px] py-2.5 text-sm font-semibold transition-all duration-150"
                style={{
                  background: mode === m ? "#fff" : "transparent",
                  color: mode === m ? "#1F2937" : "#526273",
                  boxShadow: mode === m ? "0 1px 4px rgba(31,41,55,.12)" : "none",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                {m === "login" ? "Log in" : "Register"}
              </button>
            ))}
          </div>

          {/* Heading */}
          <h1 style={{ fontFamily: "'Newsreader',serif", fontSize: 28, fontWeight: 600, margin: "0 0 4px" }}>
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p style={{ fontSize: 14, color: "#526273", margin: "0 0 22px", lineHeight: 1.5 }}>
            {mode === "login"
              ? "Log in to your Saviya account to continue."
              : "Choose your role and join the Saviya relief network."}
          </p>

          {/* Role chooser */}
          <div style={{ fontSize: 12, color: "#6B7785", marginBottom: 9, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".1em" }}>
            SELECT YOUR ROLE
          </div>
          <div className="grid grid-cols-3 gap-2.5 mb-6">
            {ROLES.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className="flex flex-col items-center gap-2 py-3.5 px-2 rounded-[13px] text-center transition-all duration-150 cursor-pointer"
                  style={{
                    border: active ? "1.5px solid #146C94" : "1.5px solid #D8E0E7",
                    background: active ? "#146C94" : "#fff",
                    color: active ? "#fff" : "#526273",
                    boxShadow: active ? "0 4px 14px -4px rgba(20,108,148,.4)" : "none",
                  }}
                >
                  <span
                    className="ms text-[22px]"
                    style={{ color: active ? "#fff" : "#146C94" }}
                  >
                    {r.icon}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.15 }}>{r.label}</div>
                    <div style={{ fontSize: 11, marginTop: 2, opacity: active ? 0.85 : 0.7, lineHeight: 1.3 }}>{r.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/*Form*/}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="flex flex-col gap-3.5">

              {/*LOGIN FORM*/}
              {mode === "login" && (
                <>
                  <Input
                    label="Email address"
                    type="email"

                    placeholder="you@email.lk"
                    icon="mail"
                    error={errors.email?.message}
                    {...register("email", { required: "Email is required" })}
                  />
                  <Input
                    label="Password"
                    type="password"
                    placeholder="••••••••"
                    icon="lock"
                    error={errors.password?.message}
                    {...register("password", { required: "Password is required" })}
                  />
                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 cursor-pointer" style={{ color: "#526273" }} onClick={() => setRememberMe((v) => !v)}>
                      <span
                        className="w-[17px] h-[17px] rounded-[5px] grid place-items-center flex-shrink-0"
                        style={{
                          border: rememberMe ? "1.5px solid #146C94" : "1.5px solid #D8E0E7",
                          background: rememberMe ? "#146C94" : "#fff",
                          transition: "all .15s",
                        }}
                      >
                        {rememberMe && <span className="ms text-white text-[13px]">check</span>}
                      </span>
                      Remember me
                    </label>
                    <Link to="/forgot-password" style={{ color: "#146C94", fontWeight: 600, fontSize: 13, textDecoration: "none" }}>
                      Forgot password?
                    </Link>
                  </div>
                </>
              )}

              {/*REGISTER: DONOR*/}
              {mode === "register" && role === "donor" && (
                <>
                  <div className="flex items-start gap-2.5 rounded-[11px] p-3 text-[12.5px]" style={{ background: "#eef2ec", color: "#46604a", lineHeight: 1.5 }}>
                    <span className="ms text-[18px] flex-shrink-0" style={{ color: "#146C94" }}>bolt</span>
                    <span>Instant access — start donating and tracking your impact right away.</span>
                  </div>
                  <Input
                    label="Full name"
                    placeholder="e.g. Nimal Perera"
                    icon="person"
                    error={errors.name?.message}
                    {...register("name", { required: "Full name is required" })}
                  />
                  <Input
                    label="Email address"
                    type="email"
                    placeholder="you@email.lk"
                    icon="mail"
                    error={errors.email?.message}
                    {...register("email", { required: "Email is required" })}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Password"
                      type="password"
                      placeholder="••••••••"
                      icon="lock"
                      error={errors.password?.message}
                      {...register("password", { required: "Password is required", minLength: { value: 12, message: "Min 12 characters" } })}
                    />
                    <Input
                      label="Confirm"
                      type="password"
                      placeholder="••••••••"
                      icon="lock"
                      error={errors.confirm?.message}
                      {...register("confirm", { required: "Please confirm" })}
                    />
                  </div>
                </>
              )}

              {/* REGISTER: ORGANISATION */}
              {mode === "register" && role === "organisation" && (
                <>
                  <div className="flex items-start gap-2.5 rounded-[11px] p-3 text-[12.5px]" style={{ background: "#FFF1E3", color: "#7a5e1f", lineHeight: 1.5 }}>
                    <span className="ms text-[18px] flex-shrink-0" style={{ color: "#F28C28" }}>verified_user</span>
                    <span>Your account activates after our team verifies your documents — usually within 48 hours.</span>
                  </div>
                  <Input
                    label="Organisation name"
                    placeholder="e.g. Sarvodaya"
                    error={errors.orgName?.message}
                    {...register("orgName", { required: "Organisation name is required" })}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Registration no."
                      placeholder="NGO/2025/0000"
                      error={errors.registrationNo?.message}
                      {...register("registrationNo", { required: "Registration number is required" })}
                    />
                    <Input
                      label="Contact person"
                      placeholder="Full name"
                      error={errors.contactPerson?.message}
                      {...register("contactPerson", { required: "Required" })}
                    />
                  </div>
                  <Input
                    label="Official email"
                    type="email"
                    placeholder="ops@organisation.lk"
                    icon="mail"
                    error={errors.email?.message}
                    {...register("email", { required: "Email is required" })}
                  />
                  <Input
                    label="Password"
                    type="password"
                    placeholder="••••••••"
                    icon="lock"
                    error={errors.password?.message}
                    {...register("password", {
                      required: "Password is required",
                      minLength: { value: 12, message: "Password must be at least 12 characters" },
                      maxLength: { value: 128, message: "Password cannot exceed 128 characters" },
                    })}
                  />
                  <Input
                    label="Confirm password"
                    type="password"
                    placeholder="Repeat password"
                    icon="lock"
                    error={errors.confirm?.message}
                    {...register("confirm", { required: "Please confirm your password" })}
                  />
                  <p style={{ fontSize: 11.5, color: "#6B7785", margin: "-6px 0 0" }}>
                    Use 12–128 characters. Letters, numbers and symbols are accepted.
                  </p>
                  <div>
                    <label className="text-[12.5px] font-semibold block mb-1.5" style={{ color: "#526273" }}>Verification document</label>
                    <input
                      ref={docInputRef}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      style={{ display: "none" }}
                      onChange={(e) => setDocFileName(e.target.files[0]?.name || "")}
                    />
                    <div
                      className="border-dashed rounded-[11px] p-5 text-center cursor-pointer"
                      style={{ border: docFileName ? "1.5px dashed #146C94" : "1.5px dashed #D8E0E7", color: docFileName ? "#0A2947" : "#6B7785", background: docFileName ? "#f0f6f0" : "#fff" }}
                      onClick={() => docInputRef.current?.click()}
                    >
                      <span className="ms text-[24px] block mb-1" style={{ color: docFileName ? "#146C94" : "#6B7785" }}>
                        {docFileName ? "check_circle" : "upload_file"}
                      </span>
                      <div className="text-[12.5px]">
                        {docFileName ? docFileName : "Upload registration certificate or NGO licence (PDF, JPG, PNG)"}
                      </div>
                    </div>
                    <div className="text-[11.5px] mt-1.5" style={{ color: "#6B7785" }}>
                      Accepted: Grama Niladhari letter · Divisional Secretariat certificate · NGO Secretariat certificate
                    </div>
                  </div>
                </>
              )}

              {/* REGISTER: VOLUNTEER */}
              {mode === "register" && role === "volunteer" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Full name"
                      placeholder="e.g. Tharindu Silva"
                      error={errors.name?.message}
                      {...register("name", { required: "Name is required" })}
                    />
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-semibold" style={{ color: "#1F2937" }}>District</label>
                      <select
                        className="w-full border text-sm rounded-[10px] px-3.5 py-[10px] outline-none transition-colors"
                        style={{ borderColor: errors.district ? "#C62828" : "#D8E0E7", color: "#1F2937", background: "#fff" }}
                        {...register("district", { required: "District is required" })}
                      >
                        <option value="">Select district</option>
                        {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                  </div>
                  <Input
                    label="Email"
                    type="email"
                    placeholder="you@email.lk"
                    icon="mail"
                    error={errors.email?.message}
                    {...register("email", { required: "Email is required" })}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Password"
                      type="password"
                      placeholder="••••••••"
                      icon="lock"
                      error={errors.password?.message}
                      {...register("password", { required: "Password is required", minLength: { value: 12, message: "Min 12 characters" } })}
                    />
                    <Input
                      label="Confirm"
                      type="password"
                      placeholder="••••••••"
                      icon="lock"
                      error={errors.confirm?.message}
                      {...register("confirm", { required: "Please confirm" })}
                    />
                  </div>
                  {/* Skills chips */}
                  <div>
                    <label className="text-[12.5px] font-semibold block mb-1.5" style={{ color: "#526273" }}>Your skills</label>
                    <div className="flex flex-wrap gap-1.5">
                      {SKILLS.map((s) => (
                        <Chip key={s} label={s} selected={skills.includes(s)} onClick={() => toggleChip(skills, setSkills, s)} />
                      ))}
                    </div>
                  </div>
                  {/* Availability chips */}
                  <div>
                    <label className="text-[12.5px] font-semibold block mb-1.5" style={{ color: "#526273" }}>Availability</label>
                    <div className="flex flex-wrap gap-1.5">
                      {AVAILABILITY.map((a) => (
                        <Chip key={a} label={a} selected={avail.includes(a)} onClick={() => toggleChip(avail, setAvail, a)} />
                      ))}
                    </div>
                  </div>
                </>
              )}


            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-5 flex items-center justify-center gap-2 font-semibold text-[15px] text-white rounded-[11px] py-3.5 transition-opacity disabled:opacity-60"
              style={{ background: "#146C94", border: "none", cursor: "pointer", boxShadow: "0 8px 20px -8px rgba(20,108,148,.7)" }}
            >
              {submitting
                ? <span className="ms animate-spin text-[19px]">progress_activity</span>
                : SUBMIT_LABEL[mode][role]}
              {!submitting && <span className="ms text-[19px]">arrow_forward</span>}
            </button>
          </form>

          <div className="text-center mt-5 flex flex-col gap-2">
            <Link to="/" style={{ fontSize: 13.5, color: "#6B7785", textDecoration: "none" }}>← Back to site</Link>
            <Link
              to="/Admin"
              style={{ fontSize: 12.5, color: "#6B7785", textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 5 }}
            >
              <span className="ms" style={{ fontSize: 14 }}>shield_person</span>
              Platform admin? Login here
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
