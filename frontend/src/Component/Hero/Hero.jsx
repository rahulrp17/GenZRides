import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion, useInView, animate } from "framer-motion";
import {
  ArrowRight,
  CarFront,
  Headphones,
  IndianRupee,
  MapPin,
  Navigation,
  ShieldCheck,
  Star,
} from "lucide-react";
import GuestBookingForm from "../../Pages/guest/GuestBookingForm";
import { ROUTES as POPULAR_ROUTES } from "../Landing/routesData";

const Counter = ({
  to,
  decimals = 0,
  suffix = "",
  prefix = "",
  duration = 2,
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setValue(v),
    });
    return () => controls.stop();
  }, [inView, to, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
};

// Compact trust marks shown under the booking panel.
const PROMISES = [
  { icon: ShieldCheck, label: "Verified chauffeurs" },
  { icon: IndianRupee, label: "Upfront fares" },
  { icon: Navigation, label: "Live trip tracking" },
  { icon: Headphones, label: "24×7 human support" },
];

// Mirrors the published rate card in Component/FarePricing/FarePricing.jsx.
const FARE_ROWS = [
  { label: "One-way sedan", rate: "₹15/km" },
  { label: "Round trip sedan", rate: "₹14/km" },
  { label: "SUV one-way", rate: "₹20/km" },
  { label: "Driver bata", rate: "₹400" },
];

const slugOf = (from, to) => `${from.toLowerCase()}-to-${to.toLowerCase()}`;

const Hero = () => {
  return (
    <section className="relative overflow-hidden border-b border-ed-rule bg-white font-editorial-body text-ed-ink">
      {/* Backdrop: faint dispatch grid + warm glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ecece4 1px, transparent 1px), linear-gradient(to bottom, #ecece4 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(115% 88% at 14% -6%, #000 26%, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(115% 88% at 14% -6%, #000 26%, transparent 72%)",
          }}
        />
        <div className="absolute -right-40 -top-32 h-[34rem] w-[34rem] rounded-full bg-ed-parchment/80 blur-[130px]" />
        <div className="absolute bottom-0 left-1/4 h-[22rem] w-[22rem] rounded-full bg-ed-wine/[0.05] blur-[120px]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1280px] px-6 pb-8 pt-[88px] lg:pt-24">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-x-12">
          {/* Copy — proposition + primary actions */}
          <div className="lg:col-span-7">
            <Motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center gap-3">
                <span aria-hidden className="h-px w-10 shrink-0 bg-ed-wine" />
                <span className="font-editorial-mono text-[10px] font-medium uppercase tracking-[0.2em] text-ed-wine sm:text-[11px] sm:tracking-[0.28em]">
                  24×7 dispatch · Tamil Nadu · Puducherry · Bangalore
                </span>
              </div>

              <h1 className="mt-5 font-editorial text-[clamp(1.8rem,5vw,3.15rem)] font-bold leading-[1.1] tracking-[-0.015em] text-ed-ink">
                City rides, airport runs{" "}
                <span className="mt-1 block text-ed-wine">
                  &amp; outstation cabs.
                </span>
              </h1>

              <p className="mt-5 max-w-[56ch] text-[15.5px] leading-[1.65] text-ed-ink-soft">
                Upfront per-km fares, verified chauffeurs and live trip tracking
                — one booking flow for airport transfers, city drops and
                outstation trips. No account needed.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#book-ride"
                  className="group inline-flex items-center gap-2 rounded-[8px] bg-ed-wine px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_-12px_rgba(128,0,0,0.8)] transition-colors duration-200 hover:bg-[#690000]"
                >
                  Book a ride
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </a>
                <Link
                  to="/tariff"
                  className="inline-flex items-center gap-2 rounded-[8px] border border-ed-ink/15 bg-white px-5 py-3.5 text-sm font-bold text-ed-ink transition-colors duration-200 hover:border-ed-wine/50 hover:text-ed-wine"
                >
                  View fare chart
                </Link>
              </div>
            </Motion.div>
          </div>

          {/* Booking panel — first thing after the pitch on mobile */}
          <Motion.div
            id="book-ride"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="scroll-mt-28 lg:col-span-5 lg:row-span-2"
          >
            <div className="overflow-hidden rounded-[10px] border border-ed-ink/15 bg-white shadow-[0_28px_70px_-30px_rgba(26,26,26,0.5)]">
              <div className="flex items-center justify-between gap-3 border-b border-ed-rule bg-ed-parchment/50 px-5 py-3 sm:px-6">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ed-wine text-white">
                    <CarFront size={16} />
                  </span>
                  <div>
                    <h2 className="font-editorial text-[17px] font-bold leading-tight text-ed-ink">
                      Book your ride
                    </h2>
                    <p className="text-[11px] text-ed-ink-soft/70">
                      One-way &amp; round-trip
                      <span className="hidden sm:inline"> · guest checkout</span>
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ed-live/40 bg-ed-live/10 px-2.5 py-1 font-editorial-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#1f7a2e]">
                  <span className="h-1.5 w-1.5 rounded-full bg-ed-live" />
                  Live
                </span>
              </div>

              <div className="p-4 sm:p-6">
                <GuestBookingForm variant="editorial" />
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2">
              {PROMISES.map((promise) => (
                <div
                  key={promise.label}
                  className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ed-ink-soft"
                >
                  <promise.icon size={13} className="shrink-0 text-ed-wine" />
                  {promise.label}
                </div>
              ))}
            </div>
          </Motion.div>

          {/* Routes + proof — fills the left column's second row on desktop */}
          <div className="lg:col-span-7">
            <Motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.2em] text-ed-ink-soft/70">
                  <MapPin size={12} className="text-ed-wine" />
                  Popular routes
                </span>
                <Link
                  to="/popular-routes"
                  className="group inline-flex items-center gap-1 text-[12px] font-bold text-ed-wine underline-offset-4 hover:underline"
                >
                  All routes
                  <ArrowRight
                    size={13}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {POPULAR_ROUTES.slice(0, 4).map((route) => (
                  <Link
                    key={`${route.from}-${route.to}`}
                    to={`/routes/${slugOf(route.from, route.to)}`}
                    className="group flex items-center justify-between gap-3 rounded-[8px] border border-ed-rule bg-white/90 px-3.5 py-2.5 transition-colors duration-200 hover:border-ed-wine/50 hover:bg-ed-parchment/50"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <MapPin size={13} className="shrink-0 text-ed-wine" />
                      <span className="truncate text-[13px] font-semibold text-ed-ink">
                        {route.from}
                        <span className="mx-1 text-ed-ink-soft/40">→</span>
                        {route.to}
                      </span>
                    </span>
                    <span className="shrink-0 font-editorial-mono text-[11px] tabular-nums text-ed-ink-soft">
                      {route.fare}
                    </span>
                  </Link>
                ))}
              </div>
            </Motion.div>

            <Motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.18,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-6 grid max-w-[30rem] grid-cols-3 border-y border-ed-rule py-3.5"
            >
              <div className="pr-4">
                <p className="font-editorial text-[1.7rem] font-bold leading-none tracking-tight text-ed-ink">
                  <Counter to={50} suffix="K+" />
                </p>
                <p className="mt-1.5 font-editorial-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-ed-ink-soft/70">
                  Happy riders
                </p>
              </div>
              <div className="border-l border-ed-rule px-4">
                <p className="font-editorial text-[1.7rem] font-bold leading-none tracking-tight text-ed-ink">
                  24×7
                </p>
                <p className="mt-1.5 font-editorial-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-ed-ink-soft/70">
                  Human dispatch
                </p>
              </div>
              <div className="border-l border-ed-rule pl-4">
                <p className="flex items-center gap-1.5 font-editorial text-[1.7rem] font-bold leading-none tracking-tight text-ed-ink">
                  <Counter to={4.9} decimals={1} />
                  <Star size={15} className="text-ed-gold" fill="currentColor" />
                </p>
                <p className="mt-1.5 font-editorial-mono text-[9.5px] uppercase tracking-[0.16em] text-ed-ink-soft/60">
                  Avg rating
                </p>
              </div>
            </Motion.div>
          </div>
        </div>
      </div>

      {/* Route ticker — published corridors scroll as the hero's closing band */}
      <div
        aria-hidden
        className="relative overflow-hidden border-t border-ed-rule bg-ed-parchment"
      >
        <div className="hero-marquee flex w-max items-center py-3">
          {[...POPULAR_ROUTES, ...POPULAR_ROUTES].map((route, i) => (
            <span
              key={`${route.from}-${route.to}-${i}`}
              className="flex shrink-0 items-center whitespace-nowrap font-editorial-mono text-[9.5px] font-medium uppercase tracking-[0.22em] text-ed-ink-soft/80 sm:text-[10.5px]"
            >
              <span>{route.from}</span>
              <span className="mx-2 text-[13px] leading-none text-ed-wine">
                →
              </span>
              <span>{route.to}</span>
              <span className="mx-6 text-ed-wine/45 sm:mx-8">/</span>
            </span>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-ed-parchment to-transparent sm:w-24" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-ed-parchment to-transparent sm:w-24" />
      </div>

      {/* Fare card — published rates, doubles as the section divider */}
      <div className="relative border-t border-ed-rule bg-ed-ink text-white">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center gap-x-7 gap-y-2 px-6 py-3.5">
          <span className="inline-flex items-center gap-1.5 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.2em] text-white/45">
            <IndianRupee size={12} />
            Fare card
          </span>
          {FARE_ROWS.map((row) => (
            <span key={row.label} className="text-[12px] text-white/65">
              {row.label}
              <span className="ml-1.5 font-editorial-mono font-semibold text-white">
                {row.rate}
              </span>
            </span>
          ))}
          <Link
            to="/tariff"
            className="ml-auto inline-flex items-center gap-1.5 font-editorial-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ed-gold transition-colors duration-200 hover:text-white"
          >
            Full tariff
            <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Hero;
