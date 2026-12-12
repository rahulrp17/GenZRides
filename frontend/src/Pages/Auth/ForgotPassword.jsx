import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authAPI } from "../../services/endpoints";
import SEO from "../../components/SEO";
import AuthSplit from "../../Component/Auth/AuthSplit";
import { toast } from "react-hot-toast";
import { motion as Motion } from "framer-motion";
import { Loader2, Mail, ArrowRight, ShieldCheck } from "lucide-react";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return toast.error("Please enter your email");
    setLoading(true);
    try {
      const { data } = await authAPI.forgotPassword({ email: email.trim().toLowerCase() });
      if (data.emailWarning) {
        toast.error(data.emailWarning, { duration: 6000 });
      } else {
        toast.success(data.message || "OTP sent to your email");
      }
      navigate("/verify-otp", { state: { email: email.trim().toLowerCase() } });
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.message || err.message || "Failed to send OTP";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplit eyebrow="Recover Access">
      <SEO title="Forgot Password" description="Reset your GenZRides password with a secure OTP sent to your email." path="/forgot-password" noindex />
      <Motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full border border-ed-rule bg-ed-canvas rounded-[10px] shadow-[0_20px_60px_rgba(26,26,26,0.08)] p-6 sm:p-8"
      >
        <div className="flex items-start gap-3 mb-2">
          <div className="w-11 h-11 shrink-0 rounded-[8px] bg-ed-wine flex items-center justify-center">
            <ShieldCheck size={22} className="text-ed-canvas" />
          </div>
          <div className="min-w-0">
            <h2 className="font-editorial text-2xl font-bold text-ed-ink tracking-tight">Forgot Password</h2>
            <p className="font-editorial-mono text-ed-wine text-[10px] uppercase tracking-[0.22em] mt-0.5">Reset in 30 seconds</p>
          </div>
        </div>
        <p className="font-editorial-body text-ed-ink-soft mb-6 text-sm">Enter your registered email and we&apos;ll send a 6-digit OTP valid for 10 minutes.</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block font-editorial-body text-sm font-semibold text-ed-ink mb-1.5">Email Address</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ed-ink-soft/60" />
              <input
                id="email"
                type="email"
                className="w-full pl-10 pr-4 py-3 bg-white border border-ed-rule rounded-[6px] font-editorial-body text-ed-ink placeholder-ed-ink-soft/50 focus:outline-none focus:ring-2 focus:ring-ed-wine/20 focus:border-ed-wine transition"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center gap-2 bg-ed-wine text-ed-canvas font-editorial-body font-semibold py-3 rounded-[6px] transition-colors hover:bg-ed-ink disabled:opacity-50"
          >
            {loading ? <><Loader2 className="animate-spin h-4 w-4" /> Sending OTP...</> : <>Send OTP <ArrowRight size={18} /></>}
          </button>

          <div className="text-center font-editorial-body text-sm text-ed-ink-soft">
            Remember your password? <Link to="/login" className="text-ed-wine hover:underline font-semibold">Login</Link>
          </div>
        </form>
      </Motion.div>
    </AuthSplit>
  );
};

export default ForgotPassword;
