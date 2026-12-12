import React from "react";
import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import { hero4, hero8, hero10 } from "../../assets/images";

const AUTH_SLIDES = [
  {
    img: hero10,
    title: "Every Journey Deserves a Better Ride",
    sub: "Premium cabs, verified chauffeurs, transparent fares.",
  },
  {
    img: hero8,
    title: "Airport runs, perfected",
    sub: "Flight-synced pickups across Tamil Nadu, day and night.",
  },
  {
    img: hero4,
    title: "Outstation escapes",
    sub: "Highway-ready cars for temple trails and hill stations.",
  },
];

/**
 * Shared split-screen shell for all auth pages.
 * Left: auto-sliding cinematic imagery (desktop only).
 * Right: the page's own form (logic untouched by this shell).
 */
const AuthSplit = ({ children, eyebrow = "GenZRides" }) => (
  <div className="ed-scope min-h-[100dvh] grid lg:grid-cols-[1.05fr_1fr] bg-ed-canvas">
    {/* LEFT — hero slider (desktop only) */}
    <div className="ed-dark hidden lg:block relative overflow-hidden min-h-[100dvh] bg-ed-ink">
      <Swiper
        modules={[Autoplay, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        speed={1200}
        loop
        autoplay={{ delay: 4500, disableOnInteraction: false }}
        allowTouchMove={false}
        className="absolute inset-0 w-full h-full"
      >
        {AUTH_SLIDES.map((s) => (
          <SwiperSlide key={s.title}>
            <div className="relative w-full h-full">
              <img
                src={s.img}
                alt={s.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/30" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Overlay content */}
      <div className="absolute inset-0 z-10 flex flex-col justify-between p-10 xl:p-14 pointer-events-none">
        <Link to="/" className="pointer-events-auto flex items-center gap-3 w-fit">
          <img
            src="/logo5.png"
            alt="logo"
            className="w-11 h-11 rounded-full object-cover ring-1 ring-white/40"
          />
          <div className="leading-tight">
            <p className="font-editorial text-lg font-bold text-white tracking-tight">
              GenZRides
            </p>
            <p className="font-editorial-mono text-[11px] uppercase tracking-[0.2em] text-white/75">
              Premium Rides
            </p>
          </div>
        </Link>

        <div>
          <p className="font-editorial-mono text-xs uppercase tracking-[0.25em] text-white/70 mb-3">
            {eyebrow}
          </p>
          <p className="font-editorial text-3xl xl:text-4xl font-bold text-white leading-tight max-w-md">
            Every Journey Deserves a Better Ride.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-6 font-editorial-body text-sm text-white/75">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white/60" /> 50K+ riders
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white/60" /> 4.9 rating
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white/60" /> 24×7 support
            </span>
          </div>
        </div>
      </div>
    </div>

    {/* RIGHT — form side (paper) */}
    <div className="relative flex items-center justify-center px-4 sm:px-8 py-10 overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-0 top-0 h-full w-px bg-ed-rule hidden lg:block" />
        <div className="absolute -top-28 right-0 h-80 w-80 rounded-full bg-ed-parchment blur-[110px]" />
        <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-ed-wine/[0.05] blur-[110px]" />
      </div>

      <Motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-md"
      >
        {/* Clickable brand logo — mobile only (desktop shows it on the hero panel) */}
        <Link to="/" aria-label="GenZRides home" className="lg:hidden flex items-center justify-center gap-2.5 mb-6 w-fit mx-auto">
          <img
            src="/logo5.png"
            alt="GenZRides logo"
            className="w-11 h-11 rounded-[8px] object-cover ring-1 ring-ed-rule"
          />
          <span className="text-left leading-tight">
            <span className="block font-editorial text-lg font-bold text-ed-ink tracking-tight">
              Gen<span className="text-ed-wine">Z</span>Rides
            </span>
            <span className="block font-editorial-mono text-[10px] uppercase tracking-[0.2em] text-ed-ink-soft/70">
              Premium Rides
            </span>
          </span>
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-editorial-body text-sm font-semibold text-ed-ink-soft hover:text-ed-wine mb-6 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>
        {children}
      </Motion.div>
    </div>
  </div>
);

export default AuthSplit;
