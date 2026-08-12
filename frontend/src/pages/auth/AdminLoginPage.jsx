import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext.jsx";
import Input from "../../components/ui/Input.jsx";
import logo from "../../assets/logo/saviya logo1.png";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { user, login, logout } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  // Already signed in as admin — skip straight to the dashboard.
  // Any other role is left alone here (no auto-redirect) so this page
  // never bounces someone else's session before the role check below runs.
  useEffect(() => {
    if (user?.role === "admin") navigate("/app/admin/dashboard", { replace: true });
  }, [user, navigate]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const user = await login({ email: data.email, password: data.password });
      if (user.role !== "admin") {
        await logout();
        toast.error("This portal is for platform administrators only");
        return;
      }
      toast.success("Welcome back");
      navigate("/app/admin/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Cannot reach the Saviya server. Check the API address and network connection.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#0A2947" }}>
      <div style={{ width: 380, maxWidth: "100%", padding: "0 20px" }}>
        <div className="flex flex-col items-center" style={{ marginBottom: 28 }}>
          <img
            src={logo}
            alt="Saviya"
            style={{ width: 48, height: 48, borderRadius: 13, objectFit: "cover", marginBottom: 14, boxShadow: "0 4px 14px -4px rgba(20,108,148,.6)" }}
          />
          <h1 style={{ fontFamily: "'Newsreader',serif", fontSize: 22, fontWeight: 600, color: "#fff", margin: 0 }}>
            Saviya Admin Portal
          </h1>
          <p style={{ fontSize: 13, color: "#D8E0E7", margin: "4px 0 0" }}>Platform staff access only</p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 16, padding: 26, boxShadow: "0 24px 50px -20px rgba(0,0,0,.4)" }}
        >
          <div className="flex flex-col gap-3.5">
            <Input
              label="Email"
              type="email"
              placeholder="you@saviya.lk"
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
          </div>

          <div className="text-right" style={{ marginTop: 10 }}>
            <Link to="/forgot-password" style={{ color: "#146C94", fontWeight: 600, fontSize: 12.5, textDecoration: "none" }}>
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-4 flex items-center justify-center gap-2 font-semibold text-[14.5px] text-white rounded-[11px] py-3 transition-opacity disabled:opacity-60"
            style={{ background: "#0A2947", border: "none", cursor: "pointer" }}
          >
            {submitting
              ? <span className="ms animate-spin text-[18px]">progress_activity</span>
              : "Sign in"}
          </button>
        </form>

        <p className="text-center" style={{ fontSize: 12, color: "#6B7785", marginTop: 18 }}>
          Admin accounts are provisioned directly — there is no self-registration.
        </p>
      </div>
    </div>
  );
}
