import React, { useEffect, useRef, useState } from "react";
import { motion as Motion, useInView, animate } from "framer-motion";
import { ArrowRight, Star, ShieldCheck, Route } from "lucide-react";
import GuestBookingForm from "../../Pages/guest/GuestBookingForm";
import { about2 } from "../../assets/images";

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

const ROUTE_TICKER = [
  "Chennai → Bangalore",
  "Trichy → Chennai",
  "Madurai → Rameshwaram",
  "Coimbatore → Salem",
  "Chennai → Madurai",
  "Madurai → Trichy",
];

// Masked line reveal — editorial motion primitive.
const RevealLine = ({ children, delay = 0, className = "" }) => (
  <span className={`block overflow-hidden ${className}`}>
    <Motion.span
      className="block"
      initial={{ y: "110%" }}
      animate={{ y: "0%" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Motion.span>
  </span>
);

const Hero = () => {
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-x-clip bg-white text-ed-ink">
      
      <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center px-6 pb-6 pt-24 lg:pt-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-x-10 lg:gap-y-6">
          {/* LEFT — editorial story (7 columns) */}
          <div className="lg:col-span-7">
            <Motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center gap-3">
                <span aria-hidden className="h-px w-10 bg-ed-wine" />
                <span className="font-editorial-mono text-[11px] font-medium uppercase tracking-[0.28em] text-ed-wine">
                  Issue 01 — Regional &amp; City Dispatch
                </span>
              </div>

              <h1 className="font-editorial mt-4 text-[clamp(2.3rem,4.4vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.02em] text-ed-ink">
                <RevealLine delay={0.05}>Every mile,</RevealLine>
                <RevealLine delay={0.14}>
                  <span className="italic text-ed-wine">properly arranged.</span>
                </RevealLine>
              </h1>

              <p className="mt-4 max-w-[56ch] font-editorial-body text-[15.5px] leading-[1.65] text-ed-ink-soft">
                Punctual city transfers, verified outstation chauffeurs and
                transparent per-km billing — dispatched across Tamil Nadu,
                Puducherry and Bangalore. No surge games, no guesswork at the
                meter.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
                <a
                  href="#fleet"
                  className="group inline-flex items-center gap-2 font-editorial-body text-sm font-bold text-ed-ink underline decoration-ed-rule decoration-1 underline-offset-[6px] transition-colors duration-200 hover:text-ed-wine hover:decoration-ed-wine"
                >
                  Explore fleet &amp; fares
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </a>
                <span className="inline-flex items-center gap-2 font-editorial-mono text-[10px] uppercase tracking-[0.18em] text-ed-ink-soft/70">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ed-live opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-ed-live" />
                  </span>
                  Dispatch live · 24/7
                </span>
              </div>
            </Motion.div>
          </div>

          {/* RIGHT — distinct utility booking panel (5 columns, spans 2 rows) */}
          <Motion.div
            id="book-ride"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="scroll-mt-28 lg:col-span-5 lg:row-span-2"
          >
            <div className="relative overflow-hidden rounded-[8px] border-[1.5px] border-ed-ink-soft bg-white shadow-[0_12px_32px_rgba(26,26,26,0.10)]">
              <div aria-hidden className="h-1.5 w-full bg-ed-wine" />
              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4 pb-4">
                  <div>
                    <h2 className="font-editorial text-xl font-bold tracking-[-0.01em] text-ed-ink">
                      Reserve your ride
                    </h2>
                    <p className="mt-1 font-editorial-body text-xs text-ed-ink-soft/70">
                      One-way &amp; round-trip · no login needed
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ed-live/40 bg-ed-live/10 px-3 py-1.5 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#1f7a2e]">
                    <span className="h-1.5 w-1.5 rounded-full bg-ed-live" />
                    Live
                  </span>
                </div>
                <GuestBookingForm variant="editorial" />
              </div>
            </div>
            <p className="mt-3 flex items-center gap-2 font-editorial-mono text-[10px] uppercase tracking-[0.16em] text-ed-ink-soft/60">
              <ShieldCheck size={13} /> Verified chauffeurs · transparent
              billing
            </p>
          </Motion.div>

          {/* LEFT — framed travel visual + stats (7 columns, second row) */}
          <div className="lg:col-span-7">
            <Motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="relative">
                <div
                  aria-hidden
                  className="absolute -left-2 -top-2 h-full w-full rounded-[8px] border border-ed-rule"
                />
                <div className="relative overflow-hidden rounded-[8px] border-[1.5px] border-ed-ink-soft bg-ed-parchment">
                  <img
                    src={about2}
                    alt="A cab travelling an open highway in Tamil Nadu"
                    className="h-[220px] w-full object-cover sm:h-[280px] lg:h-[clamp(150px,21vh,210px)]"
                    fetchPriority="high"
                    decoding="async"
                    loading="eager"
                    width={1920}
                    height={1080}
                    sizes="(min-width: 1024px) 56vw, 100vw"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-ed-ink/80 via-ed-ink/20 to-transparent p-4">
                    <p className="font-editorial-mono text-[10px] uppercase tracking-[0.2em] text-white/90">
                      NH-48 · Chennai → Bangalore
                    </p>
                    <span className="inline-flex items-center gap-1.5 font-editorial-mono text-[10px] uppercase tracking-[0.2em] text-ed-gold">
                      <Route size={12} /> Est. 2019
                    </span>
                  </div>
                </div>
              </div>

              {/* Editorial stat row */}
              <div className="mt-4 grid grid-cols-3 gap-4 border-y border-ed-rule py-3">
                <div>
                  <p className="font-editorial text-3xl font-bold text-ed-ink">
                    <Counter to={50} suffix="K+" />
                  </p>
                  <p className="mt-1 font-editorial-mono text-[10px] uppercase tracking-[0.18em] text-ed-ink-soft/60">
                    Happy riders
                  </p>
                </div>
                <div className="border-l border-ed-rule pl-4">
                  <p className="font-editorial text-3xl font-bold text-ed-ink">
                    24×7
                  </p>
                  <p className="mt-1 font-editorial-mono text-[10px] uppercase tracking-[0.18em] text-ed-ink-soft/60">
                    Human dispatch
                  </p>
                </div>
                <div className="border-l border-ed-rule pl-4">
                  <p className="flex items-center gap-1.5 font-editorial text-3xl font-bold text-ed-ink">
                    <Counter to={4.9} decimals={1} />
                    <Star size={18} className="text-ed-gold" fill="currentColor" />
                  </p>
                  <p className="mt-1 font-editorial-mono text-[10px] uppercase tracking-[0.18em] text-ed-ink-soft/60">
                    Avg rating
                  </p>
                </div>
              </div>
            </Motion.div>
          </div>
        </div>
      </div>

      {/* Route ticker — parchment editorial band, pinned to the hero foot */}
      <div className="relative mt-auto overflow-hidden border-y border-ed-rule bg-orange-100">
        <div className="ed-marquee flex w-max items-center gap-10 py-2.5">
          {[...ROUTE_TICKER, ...ROUTE_TICKER].map((route, i) => (
            <span
              key={i}
              className="flex items-center gap-10 whitespace-nowrap font-editorial-mono text-[11px] uppercase tracking-[0.18em] text-ed-ink-soft/80"
            >
              {route}
              <span className="text-ed-wine">/</span>
            </span>
          ))}
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-ed-parchment to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-ed-parchment to-transparent"
        />
      </div>
    </section>
  );
};

export default Hero;
