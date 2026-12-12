import React, { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion as Motion } from 'framer-motion';
import { Loader2, Eye, EyeOff, Car, ChevronLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth';
import SEO from '../../components/SEO';
import AuthSplit from '../../Component/Auth/AuthSplit';

const DriverLogin = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();
  const inFlight = useRef(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ mode: 'onBlur' });

  if (user) {
    if (user.role === 'driver') return <Navigate to="/driver" replace />;
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    return <Navigate to="/customer" replace />;
  }

  const onSubmit = async (data) => {
    // Exactly one login request per submit — ignore bursts/double-taps.
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      await login({ email: data.email, password: data.password });
      toast.success('Login successful!');
      navigate('/driver');
    } catch (error) {
      if (error?.response?.status === 429) {
        const retryAfter = error?.response?.headers?.['retry-after'];
        toast.error(
          `Too many attempts.${retryAfter ? ` Please wait ${retryAfter}s and try again.` : ' Please wait a few minutes and try again.'}`
        );
      } else {
        toast.error(error?.response?.data?.message || error?.message || 'Login failed');
      }
    } finally {
      inFlight.current = false;
    }
  };

  return (
    <AuthSplit eyebrow="Driver Access">
      <SEO title="Driver Login" description="Driver sign-in for ride requests, earnings and wallet." path="/driver/login" noindex />
      <Motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full"
      >
        <Link
          to="/driver/continue"
          className="inline-flex items-center gap-1 font-editorial-body text-sm font-semibold text-ed-ink-soft hover:text-ed-wine mb-6 transition-colors"
        >
          <ChevronLeft size={16} />
          Back
        </Link>

        <div className="border border-ed-rule bg-ed-canvas rounded-[10px] shadow-[0_20px_60px_rgba(26,26,26,0.08)] p-6 sm:p-8">
          <div className="flex items-start gap-3 mb-2">
            <div className="w-11 h-11 shrink-0 rounded-[8px] bg-ed-wine flex items-center justify-center">
              <Car size={22} className="text-ed-canvas" />
            </div>
            <div className="min-w-0">
              <h1 className="font-editorial text-2xl font-bold text-ed-ink tracking-tight">Driver Login</h1>
              <p className="font-editorial-mono text-ed-wine text-[10px] uppercase tracking-[0.22em] mt-0.5">Chauffeur Access</p>
            </div>
          </div>
          <p className="font-editorial-body text-ed-ink-soft text-sm mt-1 mb-6">Welcome back! Sign in to your driver account.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block font-editorial-body text-sm font-semibold text-ed-ink mb-1.5">
                Email
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                className={`w-full px-4 py-3 bg-white border rounded-[6px] font-editorial-body text-ed-ink placeholder-ed-ink-soft/50 focus:outline-none focus:ring-2 focus:ring-ed-wine/20 focus:border-ed-wine transition-all ${
                  errors.email ? 'border-red-400' : 'border-ed-rule'
                }`}
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Enter a valid email address',
                  },
                })}
              />
              {errors.email && (
                <p className="mt-1 font-editorial-body text-sm text-red-700">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block font-editorial-body text-sm font-semibold text-ed-ink mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={`w-full px-4 py-3 pr-11 bg-white border rounded-[6px] font-editorial-body text-ed-ink placeholder-ed-ink-soft/50 focus:outline-none focus:ring-2 focus:ring-ed-wine/20 focus:border-ed-wine transition-all ${
                    errors.password ? 'border-red-400' : 'border-ed-rule'
                  }`}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 8,
                      message: 'Password must be at least 8 characters',
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ed-ink-soft/70 hover:text-ed-wine transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 font-editorial-body text-sm text-red-700">{errors.password.message}</p>
              )}
              <div className="text-right mt-1.5">
                <Link
                  to="/forgot-password"
                  className="font-editorial-body text-xs font-semibold text-ed-wine hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || loading}
              className="w-full py-3 bg-ed-wine text-ed-canvas font-editorial-body font-semibold rounded-[6px] flex items-center justify-center gap-2 transition-colors hover:bg-ed-ink disabled:opacity-50"
            >
              {(isSubmitting || loading) && <Loader2 size={18} className="animate-spin" />}
              Sign In
            </button>
          </form>

          <p className="text-center font-editorial-body text-sm text-ed-ink-soft mt-6">
            Don&apos;t have an account?{' '}
            <Link to="/driver/register" className="text-ed-wine hover:underline font-semibold transition-colors">
              Register
            </Link>
          </p>
        </div>

        <p className="text-center font-editorial-body text-xs text-ed-ink-soft/70 mt-6">
          After registration, your account will be reviewed by our team.
        </p>
      </Motion.div>
    </AuthSplit>
  );
};

export default DriverLogin;
