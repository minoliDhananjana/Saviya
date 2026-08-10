import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import Input from "../../components/ui/Input.jsx";
import { resetPassword } from "../../services/authService.js";
import logo from "../../assets/logo/saviya logo1.png";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const onSubmit = async ({ password }) => {
    if (!token) { toast.error("This reset link is missing its token"); return; }
    setSubmitting(true);
    try {
      await resetPassword(token, password);
      toast.success("Password reset — please log in");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Reset link is invalid or has expired");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#F4F7F9" }}>
      <div style={{ width: 420, maxWidth: "100%", padding: "0 20px" }}>
        <Link to="/" className="flex items-center gap-3 justify-center" style={{ marginBottom: 28, textDecoration: "none" }}>
          <img src={logo} alt="Saviya" style={{ width: 40, height: 40, borderRadius: 11, objectFit: "cover" }} />
          <div style={{ fontFamily: "'Newsreader',serif", fontSize: 20, fontWeight: 600, color: "#1F2937" }}>Saviya</div>
        </Link>

        <div style={{ background: "#fff", border: "1px solid #D8E0E7", borderRadius: 18, padding: 30 }}>
          <h1 style={{ fontFamily: "'Newsreader',serif", fontSize: 24, fontWeight: 600, margin: "0 0 6px", color: "#1F2937" }}>Set a new password</h1>
          <p style={{ fontSize: 14, color: "#526273", margin: "0 0 22px", lineHeight: 1.5 }}>
            Choose a new password for your account.
          </p>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="flex flex-col gap-3.5">
              <Input
                label="New password"
                type="password"
                placeholder="••••••••"
                icon="lock"
                error={errors.password?.message}
                {...register("password", { required: "Password is required", minLength: { value: 12, message: "Min 12 characters" } })}
              />
              <Input
                label="Confirm password"
                type="password"
                placeholder="••••••••"
                icon="lock"
                error={errors.confirm?.message}
                {...register("confirm", {
                  required: "Please confirm",
                  validate: (v) => v === watch("password") || "Passwords do not match",
                })}
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-5 flex items-center justify-center gap-2 font-semibold text-[15px] text-white rounded-[11px] py-3.5 transition-opacity disabled:opacity-60"
              style={{ background: "#146C94", border: "none", cursor: "pointer" }}
            >
              {submitting
                ? <span className="ms animate-spin text-[19px]">progress_activity</span>
                : "Reset password"}
            </button>
          </form>
        </div>

        <div className="text-center mt-5" style={{ fontSize: 13.5, color: "#6B7785" }}>
          <Link to="/login" style={{ color: "#146C94", fontWeight: 600, textDecoration: "none" }}>← Back to login</Link>
        </div>
      </div>
    </div>
  );
}
