import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
  ShieldAlert,
  ArrowLeft,
  Home,
  LayoutDashboard,
  LogIn,
  Fingerprint,
  LockKeyhole,
  LifeBuoy,
  ChevronRight,
} from "lucide-react";
import Navbar from "../Component/Navbar/Navbar";
import Footer from "../Component/Footer/Footer";
import SEO from "../components/SEO";
import useAuth from "../hooks/useAuth";

const ROLE_HOME = {
  admin: "/admin",
  driver: "/driver",
  customer: "/customer",
};

const ROLE_LABEL = {
  admin: "Admins",
  driver: "Drivers",
  customer: "Customers",
};

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] },
  }),
};

/**
 * 401 - role-aware "access denied" page in the editorial paper palette.
 * Guests are sent to login by the layouts; this page covers authenticated
 * role mismatches (and direct visits, which get generic copy + a login CTA).
 * All routing/guard logic is untouched.
 */
const Unauthorized = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const requiredRole = location.state?.requiredRole || null;
  const from = location.state?.from || null;
  const home = ROLE_HOME[user?.role] || "/";
  const signedIn = Boolean(user);

  return (
    <main className="min-h-screen flex flex-col overflow-x-clip bg-ed-canvas font-editorial-body text-ed-ink">
      <SEO
        noindex
        title="Unauthorized - 401"
        description="You don't have permission to view this page. Head back to your dashboard or sign in with an authorized account."
        path="/unauthorized"
      />
      <Navbar variant="editorial" />

      <section className="relative flex flex-1 items-center justify-center px-4 py-14 sm:px-6 md:py-20">
        {/* Ambient backdrop — hairline grid + parchment wash */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "linear-gradient(rgba(26,26,26,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(26,26,26,0.045) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
              maskImage: "radial-gradient(ellipse 75% 65% at 50% 40%, black 30%, transparent 75%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 65% at 50% 40%, black 30%, transparent 75%)",
            }}
          />
          <div className="absolute -top-24 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-ed-wine/[0.05] blur-[140px]" />
          <div className="absolute bottom-[-8rem] left-[8%] h-[26rem] w-[26rem] rounded-full bg-ed-parchment blur-[140px]" />
        </div>

        <Motion.div initial="hidden" animate="show" className="relative w-full max-w-3xl">
          <div className="relative overflow-hidden rounded-[8px] border border-ed-rule bg-white shadow-[0_24px_80px_rgba(26,26,26,0.10)]">
            {/* Top wine rule */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ed-wine/60 to-transparent" />

            {/* Header strip */}
            <Motion.div
              variants={fadeUp}
              custom={0}
              className="relative flex flex-wrap items-center gap-2.5 px-6 pt-6 sm:px-9 sm:pt-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 font-editorial-mono text-[11px] font-bold uppercase tracking-[0.22em] text-red-700">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-600" />
                </span>
                Error 401
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ed-rule bg-ed-parchment px-3.5 py-1.5 font-editorial-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-ed-ink-soft">
                <LockKeyhole size={12} className="text-ed-ink-soft/70" />
                Restricted zone
              </span>
              {requiredRole && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-ed-wine/30 bg-ed-wine/[0.06] px-3.5 py-1.5 font-editorial-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ed-wine">
                  <Fingerprint size={12} />
                  {ROLE_LABEL[requiredRole] || requiredRole} only
                </span>
              )}
            </Motion.div>

            <div className="relative grid gap-8 px-6 py-8 sm:gap-10 sm:px-9 sm:py-10 md:grid-cols-[auto_1fr] md:items-center">
              {/* Emblem */}
              <Motion.div variants={fadeUp} custom={1} className="flex justify-center md:block">
                <div className="relative h-40 w-40 shrink-0 sm:h-48 sm:w-48">
                  <div aria-hidden className="absolute inset-0 rounded-full border border-ed-rule" />
                  <div aria-hidden className="absolute inset-6 rounded-full border border-ed-rule/70" />
                  <div className="absolute inset-9 flex items-center justify-center rounded-[8px] border border-ed-wine/25 bg-ed-parchment sm:inset-10">
                    <ShieldAlert size={40} className="text-ed-wine" />
                  </div>
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full border border-ed-ink bg-ed-ink px-4 py-1 font-editorial-mono text-sm font-bold tracking-[0.3em] text-white shadow-lg">
                    401
                  </div>
                </div>
              </Motion.div>

              {/* Copy */}
              <div className="text-center md:text-left">
                <Motion.p
                  variants={fadeUp}
                  custom={2}
                  className="font-editorial text-base italic text-ed-wine"
                >
                  Hold on — this area is off-limits for this account.
                </Motion.p>
                <Motion.h1
                  variants={fadeUp}
                  custom={3}
                  className="mt-2 font-editorial text-3xl font-bold leading-[1.05] tracking-tight text-ed-ink sm:text-[2.6rem]"
                >
                  Access <span className="italic text-ed-wine">denied.</span>
                </Motion.h1>
                <Motion.p
                  variants={fadeUp}
                  custom={4}
                  className="mx-auto mt-3 max-w-md text-sm leading-[1.75] text-ed-ink-soft sm:text-[15px] md:mx-0"
                >
                  {signedIn ? (
                    <>
                      You&apos;re signed in as{" "}
                      <span className="font-semibold text-ed-ink">{user.name || user.role}</span>
                      {requiredRole ? (
                        <>
                          {" "}— but this zone needs{" "}
                          <span className="font-semibold text-ed-ink">
                            {ROLE_LABEL[requiredRole] || requiredRole}-level
                          </span>{" "}
                          clearance.
                        </>
                      ) : (
                        <> — this account doesn&apos;t have clearance for this zone.</>
                      )}
                    </>
                  ) : (
                    <>This is a members-only zone. Sign in with an authorized account to continue.</>
                  )}
                </Motion.p>

                {/* Context tiles */}
                <Motion.div
                  variants={fadeUp}
                  custom={5}
                  className="mt-6 grid grid-cols-1 gap-2.5 text-left sm:grid-cols-3"
                >
                  <div className="rounded-[6px] border border-ed-rule bg-ed-parchment/60 px-4 py-3">
                    <p className="font-editorial-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ed-ink-soft/70">
                      Signed in as
                    </p>
                    <p className="mt-1 truncate text-sm font-semibold text-ed-ink">
                      {signedIn ? (
                        <>
                          {user.name || "Account"}{" "}
                          <span className="font-normal text-ed-ink-soft">· {user.role}</span>
                        </>
                      ) : (
                        "Guest"
                      )}
                    </p>
                  </div>
                  <div className="rounded-[6px] border border-ed-rule bg-ed-parchment/60 px-4 py-3">
                    <p className="font-editorial-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ed-ink-soft/70">
                      Needs access
                    </p>
                    <p className="mt-1 text-sm font-semibold text-ed-ink">
                      {requiredRole ? ROLE_LABEL[requiredRole] || requiredRole : "Authorized role"}
                    </p>
                  </div>
                  <div className="rounded-[6px] border border-ed-rule bg-ed-parchment/60 px-4 py-3">
                    <p className="font-editorial-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ed-ink-soft/70">
                      Blocked route
                    </p>
                    <p className="mt-1.5 truncate font-editorial-mono text-xs text-ed-ink-soft" title={from || "/"}>
                      {from || "/"}
                    </p>
                  </div>
                </Motion.div>
              </div>
            </div>

            {/* Actions */}
            <Motion.div
              variants={fadeUp}
              custom={6}
              className="relative border-t border-ed-rule bg-ed-parchment/40 px-6 py-5 sm:px-9 sm:py-6"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {signedIn ? (
                  <Link
                    to={home}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[6px] bg-ed-wine px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-ed-ink"
                  >
                    <LayoutDashboard size={16} /> Take me to my dashboard
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    state={from ? { from } : undefined}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[6px] bg-ed-wine px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-ed-ink"
                  >
                    <LogIn size={16} /> Sign in to continue
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[6px] border border-ed-rule bg-white px-6 py-3 text-sm font-semibold text-ed-ink transition-colors hover:bg-ed-parchment"
                >
                  <ArrowLeft size={16} /> Go back
                </button>
                <Link
                  to="/"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[6px] px-6 py-3 text-sm font-semibold text-ed-ink-soft transition-colors hover:bg-white hover:text-ed-ink"
                >
                  <Home size={16} /> Home
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ed-ink-soft/80">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldAlert size={13} className="text-ed-wine/70" />
                  Protected by GenZRides role-based access
                </span>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1 font-semibold text-ed-ink-soft transition-colors hover:text-ed-wine"
                >
                  <LifeBuoy size={13} /> Need clearance? Contact support
                  <ChevronRight size={13} />
                </Link>
              </div>
            </Motion.div>
          </div>

          <Motion.p
            variants={fadeUp}
            custom={7}
            className="mt-6 text-center font-editorial-mono text-[11px] uppercase tracking-[0.28em] text-ed-ink-soft/60"
          >
            401 · Unauthorized · {requiredRole ? `${requiredRole} zone` : "Restricted zone"}
          </Motion.p>
        </Motion.div>
      </section>

      <Footer variant="editorial" />
    </main>
  );
};

export default Unauthorized;
