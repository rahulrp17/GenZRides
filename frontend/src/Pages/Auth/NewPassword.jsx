import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { authAPI } from "../../services/endpoints";
import SEO from "../../components/SEO";
import AuthSplit from "../../Component/Auth/AuthSplit";
import { toast } from "react-hot-toast";
import { motion as Motion } from "framer-motion";
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle, Shield } from "lucide-react";

const passwordRules = [
  { test: (p) => p.length >= 8, label: "At least 8 characters" },
  { test: (p) => /[A-Z]/.test(p), label: "One uppercase letter" },
  { test: (p) => /[a-z]/.test(p), label: "One lowercase letter" },
  { test: (p) => /\d/.test(p), label: "One number" },
];

const NewPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState(location.state?.otp || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (location.state?.email) setEmail(location.state.email);
    if (location.state?.otp) setOtp(location.state.otp);
  }, [location.state]);

  const allValid = passwordRules.every((r) => r.test(newPassword)) && newPassword === confirm && newPassword.length > 0;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email || !otp) return toast.error("Session expired. Please start from Forgot Password.");
    if (!allValid) return toast.error("Please meet all password requirements");
    setLoading(true);
    try {
      const { data } = await authAPI.resetPassword({ email: email.trim().toLowerCase(), otp, newPassword });
      toast.success(data.message || "Password reset successful");
      setSuccess(true);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.message || err.message || "Reset failed";
      if (msg.toLowerCase().includes("expired")) toast.error("OTP expired. Please request a new one.");
      else if (msg.toLowerCase().includes("invalid")) toast.error("Invalid OTP. Please go back and try again.");
      else toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!email || !otp) {
    return (
      <AuthSplit eyebrow="Set New Password">
        <SEO title="Set New Password" description="Set a new password for your GenZRides account." path="/new-password" noindex />
        <Motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full border border-ed-rule bg-ed-canvas rounded-[10px] shadow-[0_20px_60px_rgba(26,26,26,0.08)] p-6 sm:p-8 text-center"
        >
          <div className="w-16 h-16 mx-auto rounded-[8px] bg-red-50 border border-red-200 flex items-center justify-center mb-4">
            <Shield size={32} className="text-red-700" />
          </div>
          <h2 className="font-editorial text-xl font-bold text-ed-ink mb-2">Session Expired</h2>
          <p className="font-editorial-body text-ed-ink-soft text-sm mb-6">Please verify your OTP first before setting a new password.</p>
          <Link
            to="/forgot-password"
            className="inline-flex items-center gap-2 px-6 py-3 bg-ed-wine text-ed-canvas rounded-[6px] font-editorial-body font-semibold transition-colors hover:bg-ed-ink"
          >
            <ArrowRight size={18} /> Start Over
          </Link>
        </Motion.div>
      </AuthSplit>
    );
  }

  return (
    <AuthSplit eyebrow="Set New Password">
      <SEO title="Set New Password" description="Set a new secure password for your GenZRides account." path="/new-password" noindex />
      <Motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full border border-ed-rule bg-ed-canvas rounded-[10px] shadow-[0_20px_60px_rgba(26,26,26,0.08)] p-6 sm:p-8"
      >
        {/* Header */}
        <div className="flex items-start gap-3 mb-2">
          <div className="w-11 h-11 shrink-0 rounded-[8px] bg-ed-wine flex items-center justify-center">
            <Lock size={22} className="text-ed-canvas" />
          </div>
          <div className="min-w-0">
            <h2 className="font-editorial text-2xl font-bold text-ed-ink tracking-tight">Set New Password</h2>
            <p className="font-editorial-mono text-ed-wine text-[10px] uppercase tracking-[0.22em] mt-0.5">Choose a strong password</p>
          </div>
        </div>
        <p className="font-editorial-body text-ed-ink-soft mb-6 text-sm">
          Create a new password for <span className="text-ed-ink font-semibold">{email}</span>
        </p>

        {success ? (
          <Motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center py-8"
          >
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-4">
              <CheckCircle size={32} className="text-emerald-700" />
            </div>
            <h3 className="font-editorial text-lg font-bold text-ed-ink mb-2">Password Reset!</h3>
            <p className="font-editorial-body text-sm text-ed-ink-soft">Redirecting to login...</p>
          </Motion.div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-5">
            {/* New Password */}
            <div>
              <label className="block font-editorial-body text-sm font-semibold text-ed-ink mb-1.5">New Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ed-ink-soft/60" />
                <input
                  type={show ? "text" : "password"}
                  className="w-full pl-10 pr-11 py-3 bg-white border border-ed-rule rounded-[6px] font-editorial-body text-ed-ink placeholder-ed-ink-soft/50 focus:outline-none focus:ring-2 focus:ring-ed-wine/20 focus:border-ed-wine transition"
                  placeholder="Enter new password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-ed-ink-soft/70 hover:text-ed-wine transition-colors">
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {/* Password rules */}
              {newPassword.length > 0 && (
                <div className="mt-2 grid grid-cols-2 gap-1">
                  {passwordRules.map((rule) => (
                    <div key={rule.label} className="flex items-center gap-1.5 font-editorial-body text-xs">
                      <CheckCircle size={12} className={rule.test(newPassword) ? "text-emerald-700" : "text-ed-ink-soft/40"} />
                      <span className={rule.test(newPassword) ? "text-emerald-700 font-semibold" : "text-ed-ink-soft/70"}>{rule.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block font-editorial-body text-sm font-semibold text-ed-ink mb-1.5">Confirm Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ed-ink-soft/60" />
                <input
                  type={show ? "text" : "password"}
                  className={`w-full pl-10 pr-4 py-3 bg-white border rounded-[6px] font-editorial-body text-ed-ink placeholder-ed-ink-soft/50 focus:outline-none focus:ring-2 transition ${
                    confirm && newPassword !== confirm
                      ? "border-red-400 focus:ring-red-500/20"
                      : confirm && newPassword === confirm
                        ? "border-emerald-600 focus:ring-emerald-500/20"
                        : "border-ed-rule focus:ring-ed-wine/20 focus:border-ed-wine"
                  }`}
                  placeholder="Repeat new password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </div>
              {confirm && newPassword !== confirm && (
                <p className="font-editorial-body text-xs text-red-700 mt-1">Passwords do not match</p>
              )}
              {confirm && newPassword === confirm && (
                <p className="font-editorial-body text-xs font-semibold text-emerald-700 mt-1 flex items-center gap-1">
                  <CheckCircle size={12} /> Passwords match
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !allValid}
              className="w-full flex justify-center items-center gap-2 bg-ed-wine text-ed-canvas font-editorial-body font-semibold py-3 rounded-[6px] transition-colors hover:bg-ed-ink disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-ed-canvas/40 border-t-ed-canvas rounded-full animate-spin" />
                  Resetting...
                </span>
              ) : (
                <>
                  Reset Password <ArrowRight size={18} />
                </>
              )}
            </button>

            <div className="text-center font-editorial-body text-sm text-ed-ink-soft">
              <Link to="/verify-otp" state={{ email }} className="text-ed-wine hover:underline font-semibold">
                Back to OTP
              </Link>
              <span className="mx-2 text-ed-ink-soft/40">·</span>
              <Link to="/login" className="text-ed-wine hover:underline font-semibold">
                Login
              </Link>
            </div>
          </form>
        )}
      </Motion.div>
    </AuthSplit>
  );
};

export default NewPassword;
