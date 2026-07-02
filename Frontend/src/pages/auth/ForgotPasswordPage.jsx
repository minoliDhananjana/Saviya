import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import Input from "../../components/ui/Input.jsx";
import { forgotPassword } from "../../services/authService.js";
import logo from "../../assets/logo/saviya logo1.png";

export default function ForgotPasswordPage() {
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async ({ email }) => {
    setSubmitting(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#f6f7f4" }}>
      <div style={{ width: 420, maxWidth: "100%", padding: "0 20px" }}>
        <Link to="/" className="flex items-center gap-3 justify-center" style={{ marginBottom: 28, textDecoration: "none" }}>
          <img src={logo} alt="Saviya" style={{ width: 40, height: 40, borderRadius: 11, objectFit: "cover" }} />
          <div style={{ fontFamily: "'Newsreader',serif", fontSize: 20, fontWeight: 600, color: "#27302a" }}>Saviya</div>
        </Link>

        <div style={{ background: "#fff", border: "1px solid #e6e9e4", borderRadius: 18, padding: 30 }}>
          {sent ? (
            <div className="text-center">
              <div style={{ width: 54, height: 54, borderRadius: "50%", background: "#e3f0e6", display: "grid", placeItems: "center", margin: "0 auto 16px" }}>
                <span className="ms" style={{ fontSize: 28, color: "#2f6b41" }}>mail</span>
              </div>
              <h1 style={{ fontFamily: "'Newsreader',serif", fontSize: 22, fontWeight: 600, margin: "0 0 8px", color: "#1f2622" }}>Check your email</h1>
              <p style={{ fontSize: 14, color: "#6b756d", lineHeight: 1.6, margin: 0 }}>
                If that email is registered, we've sent a link to reset your password. It expires in 1 hour.
              </p>
            </div>
          ) : (
            <>
              <h1 style={{ fontFamily: "'Newsreader',serif", fontSize: 24, fontWeight: 600, margin: "0 0 6px", color: "#1f2622" }}>Forgot your password?</h1>
              <p style={{ fontSize: 14, color: "#6b756d", margin: "0 0 22px", lineHeight: 1.5 }}>
                Enter the email on your account and we'll send you a reset link.
              </p>
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <Input
                  label="Email address"
                  type="email"
                  placeholder="you@email.lk"
                  icon="mail"
                  error={errors.email?.message}
                  {...register("email", { required: "Email is required" })}
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-5 flex items-center justify-center gap-2 font-semibold text-[15px] text-white rounded-[11px] py-3.5 transition-opacity disabled:opacity-60"
                  style={{ background: "#618764", border: "none", cursor: "pointer" }}
                >
                  {submitting
                    ? <span className="ms animate-spin text-[19px]">progress_activity</span>
                    : "Send reset link"}
                </button>
              </form>
            </>
          )}
        </div>

        <div className="text-center mt-5" style={{ fontSize: 13.5, color: "#8a948b" }}>
          <Link to="/login" style={{ color: "#618764", fontWeight: 600, textDecoration: "none" }}>← Back to login</Link>
        </div>
      </div>
    </div>
  );
}
