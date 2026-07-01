import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext.jsx";
import Input from "../../components/ui/Input.jsx";
import logo from "../../assets/logo/saviya logo1.png";

const ROLES = [
  { id: "donor",        label: "Donor",        icon: "favorite",      desc: "Donate & track" },
  { id: "organisation", label: "Organisation",  icon: "corporate_fare",desc: "Post campaigns" },
  { id: "volunteer",    label: "Volunteer",     icon: "diversity_3",   desc: "On-the-ground" },
  { id: "admin",        label: "Admin",         icon: "shield_person", desc: "Platform staff" },
];

const SKILLS = ["Medical", "Rescue", "Logistics", "Translation", "Coordination", "IT", "Construction", "Teaching", "Cooking", "Driving"];
const AVAILABILITY = ["Weekdays", "Weekends", "Evenings", "Full-time", "Emergency only"];
const DISTRICTS = [
  "Colombo","Gampaha","Kalutara","Kandy","Matale","Nuwara Eliya",
  "Galle","Matara","Hambantota","Jaffna","Kilinochchi","Mannar",
  "Vavuniya","Mullaitivu","Batticaloa","Ampara","Trincomalee",
  "Kurunegala","Puttalam","Anuradhapura","Polonnaruwa","Badulla",
  "Monaragala","Ratnapura","Kegalle",
];

const DASHBOARD = {
  donor:        "/app/donor/dashboard",
  organisation: "/app/org/dashboard",
  volunteer:    "/app/vol/dashboard",
  admin:        "/app/admin/dashboard",
};

const SUBMIT_LABEL = {
  login:        { donor: "Log in", organisation: "Log in", volunteer: "Log in", admin: "Log in" },
  register:     {
    donor:        "Create donor account",
    organisation: "Submit for verification",
    volunteer:    "Join as volunteer",
    admin:        "Request admin access",
  },
};

function Chip({ label, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-3 py-[7px] rounded-full text-[12.5px] font-semibold border-[1.5px] transition-colors duration-150"
      style={{
        border: selected ? "1.5px solid #618764" : "1.5px solid #d7ded7",
        background: selected ? "#e6efe6" : "#fff",
        color: selected ? "#2f4a33" : "#5b665d",
      }}
    >
      {label}
    </button>
  );
}

export default function LoginPage() {
  const navigate   = useNavigate();
  const { login, register: registerUser } = useAuth();

  const [mode, setMode]           = useState("login");
  const [role, setRole]           = useState("donor");
  const [skills, setSkills]       = useState([]);
  const [avail, setAvail]         = useState([]);
  const [submitting, setSubmitting] = useState(false);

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
      } else {
        // Only donor/volunteer forms render a confirm field — check by role,
        // not by whether data.confirm is set, since react-hook-form keeps a
        // stale value around after switching away from a role that had one.
        const hasConfirmField = role === "donor" || role === "volunteer";
        if (hasConfirmField && data.password !== data.confirm) {
          toast.error("Passwords do not match");
          setSubmitting(false);
          return;
        }
        // Derive name for roles that don't have a dedicated name field
        const derivedName =
          role === "organisation" ? (data.contactPerson || data.orgName) :
          role === "admin"        ? (data.name || data.email) :
          data.name;
        const payload = { ...data, role, name: derivedName, skills, availability: avail };
        delete payload.confirm;
        user = await registerUser(payload);
      }
      toast.success(mode === "login" ? "Welcome back!" : "Account created!");
      navigate(DASHBOARD[user.role]);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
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
          background: "linear-gradient(155deg,#2f4a33 0%,#46684b 60%,#5d8060 100%)",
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
            style={{ objectFit: "cover", boxShadow: "0 4px 12px -4px rgba(97,135,100,.6)" }}
          />
          <div style={{ lineHeight: 1.1 }}>
            <div style={{ fontFamily: "'Newsreader',serif", fontSize: 20, fontWeight: 600 }}>Saviya</div>
            <div style={{ fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: "#aebfae", fontWeight: 600 }}>
              Relief Network
            </div>
          </div>
        </Link>

        {/* Bottom content */}
        <div className="mt-auto relative z-10">
          <h2 style={{ fontFamily: "'Newsreader',serif", fontSize: 34, fontWeight: 600, lineHeight: 1.15, margin: "0 0 16px", textWrap: "balance" }}>
            One platform. Four ways to help Sri Lanka recover.
          </h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.6, color: "#d7e3d6", margin: "0 0 28px", maxWidth: 420 }}>
            Donors give and track. Organisations coordinate relief. Volunteers go to the ground. Admins keep it all honest.
          </p>
          <div className="flex gap-6">
            {[
              { val: "Rs 142M", label: "raised" },
              { val: "100%",    label: "traceable" },
              { val: "86",      label: "verified orgs" },
            ].map((s) => (
              <div key={s.label}>
                <div style={{ fontFamily: "'Newsreader',serif", fontSize: 24, fontWeight: 600 }}>{s.val}</div>
                <div style={{ fontSize: 12.5, color: "#aebfae" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel*/}
      <div
        className="flex items-start justify-center overflow-y-auto"
        style={{ padding: "46px 40px", background: "#f6f7f4", maxHeight: "100vh" }}
      >
        <div style={{ width: 440, maxWidth: "100%" }}>

          {/* Mode tabs */}
          <div
            className="flex gap-1 p-1 mb-6 rounded-[13px]"
            style={{ background: "#eceeea" }}
          >
            {["login","register"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => toggleMode(m)}
                className="flex-1 rounded-[10px] py-2.5 text-sm font-semibold transition-all duration-150"
                style={{
                  background: mode === m ? "#fff" : "transparent",
                  color:      mode === m ? "#27302a" : "#6b756d",
                  boxShadow:  mode === m ? "0 1px 4px rgba(31,38,34,.12)" : "none",
                  border:     "none",
                  cursor:     "pointer",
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
          <p style={{ fontSize: 14, color: "#6b756d", margin: "0 0 22px", lineHeight: 1.5 }}>
            {mode === "login"
              ? "Log in to your Saviya account to continue."
              : "Join the Saviya relief network today."}
          </p>

          {/* Role chooser */}
          <div style={{ fontSize: 12, color: "#8a948b", marginBottom: 9, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".1em" }}>
            I am a
          </div>
          <div className="grid grid-cols-4 gap-2 mb-6">
            {ROLES.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className="flex flex-col items-center gap-1.5 py-3 px-1.5 rounded-[12px] text-center transition-all duration-150 cursor-pointer"
                  style={{
                    border:     active ? "1.5px solid #618764" : "1.5px solid #e0e5df",
                    background: active ? "#618764" : "#fff",
                    color:      active ? "#fff" : "#5b665d",
                  }}
                >
                  <span className="ms text-[23px]">{r.icon}</span>
                  <span style={{ fontWeight: 600, fontSize: 12.5, lineHeight: 1.1 }}>{r.label}</span>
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
                    <label className="flex items-center gap-2 cursor-pointer" style={{ color: "#5b665d" }}>
                      <span
                        className="w-[17px] h-[17px] rounded-[5px] grid place-items-center flex-shrink-0"
                        style={{ border: "1.5px solid #618764", background: "#618764" }}
                      >
                        <span className="ms text-white text-[13px]">check</span>
                      </span>
                      Remember me
                    </label>
                    <button type="button" style={{ color: "#618764", fontWeight: 600, background: "none", border: "none", cursor: "pointer", fontSize: 13 }}>
                      Forgot password?
                    </button>
                  </div>
                </>
              )}

              {/*REGISTER: DONOR*/}
              {mode === "register" && role === "donor" && (
                <>
                  <div className="flex items-start gap-2.5 rounded-[11px] p-3 text-[12.5px]" style={{ background: "#eef2ec", color: "#46604a", lineHeight: 1.5 }}>
                    <span className="ms text-[18px] flex-shrink-0" style={{ color: "#618764" }}>bolt</span>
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
                      error={errors.password?.message}
                      {...register("password", { required: "Password is required", minLength: { value: 6, message: "Min 6 characters" } })}
                    />
                    <Input
                      label="Confirm"
                      type="password"
                      placeholder="••••••••"
                      error={errors.confirm?.message}
                      {...register("confirm", { required: "Please confirm" })}
                    />
                  </div>
                </>
              )}

              {/* REGISTER: ORGANISATION */}
              {mode === "register" && role === "organisation" && (
                <>
                  <div className="flex items-start gap-2.5 rounded-[11px] p-3 text-[12.5px]" style={{ background: "#f4ecd6", color: "#7a5e1f", lineHeight: 1.5 }}>
                    <span className="ms text-[18px] flex-shrink-0" style={{ color: "#9a7423" }}>verified_user</span>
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
                      {...register("registrationNo", { required: "Required" })}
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
                    {...register("password", { required: "Password is required", minLength: { value: 6, message: "Min 6 characters" } })}
                  />
                  <div>
                    <label className="text-[12.5px] font-semibold block mb-1.5" style={{ color: "#5b665d" }}>Verification documents</label>
                    <div
                      className="border-dashed rounded-[11px] p-5 text-center cursor-pointer"
                      style={{ border: "1.5px dashed #cdd5cd", color: "#9aa39b" }}
                    >
                      <span className="ms text-[24px] block mb-1">upload_file</span>
                      <div className="text-[12.5px]">Upload registration certificate &amp; NGO licence</div>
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
                      <label className="text-sm font-semibold" style={{ color: "#27302a" }}>District</label>
                      <select
                        className="w-full border text-sm rounded-[10px] px-3.5 py-[10px] outline-none transition-colors"
                        style={{ borderColor: errors.district ? "#a8482a" : "#d7ded7", color: "#27302a", background: "#fff" }}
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
                      error={errors.password?.message}
                      {...register("password", { required: "Password is required", minLength: { value: 6, message: "Min 6 characters" } })}
                    />
                    <Input
                      label="Confirm"
                      type="password"
                      placeholder="••••••••"
                      error={errors.confirm?.message}
                      {...register("confirm", { required: "Please confirm" })}
                    />
                  </div>
                  {/* Skills chips */}
                  <div>
                    <label className="text-[12.5px] font-semibold block mb-1.5" style={{ color: "#5b665d" }}>Your skills</label>
                    <div className="flex flex-wrap gap-1.5">
                      {SKILLS.map((s) => (
                        <Chip key={s} label={s} selected={skills.includes(s)} onClick={() => toggleChip(skills, setSkills, s)} />
                      ))}
                    </div>
                  </div>
                  {/* Availability chips */}
                  <div>
                    <label className="text-[12.5px] font-semibold block mb-1.5" style={{ color: "#5b665d" }}>Availability</label>
                    <div className="flex flex-wrap gap-1.5">
                      {AVAILABILITY.map((a) => (
                        <Chip key={a} label={a} selected={avail.includes(a)} onClick={() => toggleChip(avail, setAvail, a)} />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* REGISTER: ADMIN */}
              {mode === "register" && role === "admin" && (
                <>
                  <div className="flex items-start gap-2.5 rounded-[11px] p-3 text-[12.5px]" style={{ background: "#f7e7df", color: "#8a402a", lineHeight: 1.5 }}>
                    <span className="ms text-[18px] flex-shrink-0" style={{ color: "#a8482a" }}>lock</span>
                    <span>Admin accounts aren't self-registered. Access is provisioned by Saviya HQ for platform staff only.</span>
                  </div>
                  <Input
                    label="Full name"
                    placeholder="e.g. Kavindi Perera"
                    icon="person"
                    error={errors.name?.message}
                    {...register("name", { required: "Full name is required" })}
                  />
                  <Input
                    label="Work email"
                    type="email"
                    placeholder="you@saviya.lk"
                    icon="mail"
                    error={errors.email?.message}
                    {...register("email", { required: "Work email is required" })}
                  />
                  <Input
                    label="Access code"
                    placeholder="Provided by HQ"
                    icon="key"
                    error={errors.accessCode?.message}
                    {...register("accessCode", { required: "Access code is required" })}
                  />
                  <Input
                    label="Password"
                    type="password"
                    placeholder="••••••••"
                    icon="lock"
                    error={errors.password?.message}
                    {...register("password", { required: "Password is required", minLength: { value: 6, message: "Min 6 characters" } })}
                  />
                </>
              )}

            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-5 flex items-center justify-center gap-2 font-semibold text-[15px] text-white rounded-[11px] py-3.5 transition-opacity disabled:opacity-60"
              style={{ background: "#618764", border: "none", cursor: "pointer", boxShadow: "0 8px 20px -8px rgba(97,135,100,.7)" }}
            >
              {submitting
                ? <span className="ms animate-spin text-[19px]">progress_activity</span>
                : SUBMIT_LABEL[mode][role]}
              {!submitting && <span className="ms text-[19px]">arrow_forward</span>}
            </button>
          </form>

          <div className="text-center mt-5" style={{ fontSize: 13.5, color: "#8a948b" }}>
            <Link to="/" style={{ color: "#618764", fontWeight: 600, textDecoration: "none" }}>← Back to site</Link>
          </div>

        </div>
      </div>
    </div>
  );
}
