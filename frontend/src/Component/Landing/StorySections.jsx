import React from "react";
import { motion as Motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  IndianRupee,
  Clock3,
  Star,
  MapPin,
  CalendarCheck,
  CarFront,
  ArrowRight,
} from "lucide-react";
import { hero4 } from "../../assets/images";
import { Reveal, SectionHeading, GlowBlobs } from "./Reveal";
import { cardHover } from "./motion";

const WHY = [
  {
    icon: ShieldCheck,
    title: "Verified Chauffeurs",
    desc: "Background-checked, trained drivers with 4.8+ average ratings on every trip.",
  },
  {
    icon: IndianRupee,
    title: "Transparent Fares",
    desc: "Upfront tariff with zero surge surprises — the price you see is the price you pay.",
  },
  {
    icon: Clock3,
    title: "On Time, Every Time",
    desc: "Flight tracking, early arrivals and 24/7 dispatch that keeps you moving.",
  },
  {
    icon: Star,
    title: "Premium Comfort",
    desc: "Sanitised, air-conditioned cabins with bottled water and phone chargers.",
  },
];

const WHY_SPANS = [
  "lg:col-span-7",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-7",
];

export const WhyChooseUs = () => (
  <section className="relative overflow-hidden bg-ed-parchment py-[clamp(4rem,8vw,8rem)]">
    <div className="relative mx-auto w-full max-w-[1280px] px-6">
      <SectionHeading
        eyebrow="Service Standards"
        title="The details other cab companies skip"
        sub="A ride is a small piece of your day. We treat it that way — verified people, fixed billing and a dispatch desk that answers."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
        {WHY.map((w, i) => (
          <Reveal key={w.title} delay={i * 0.06} className={WHY_SPANS[i]}>
            <Motion.div
              {...cardHover}
              className="flex h-full flex-col rounded-[8px] border border-ed-rule bg-white p-7 transition-colors duration-200 hover:border-ed-ink-soft/50"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                  <w.icon size={22} className="text-ed-navy" />
                </div>
                <span className="font-editorial-mono text-[10px] uppercase tracking-[0.2em] text-ed-ink-soft/40">
                  0{i + 1}
                </span>
              </div>
              <h3 className="mt-5 font-editorial text-xl font-bold text-ed-ink">
                {w.title}
              </h3>
              <p className="mt-2 font-editorial-body text-[14px] leading-[1.7] text-ed-ink-soft/80">
                {w.desc}
              </p>
            </Motion.div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export const AboutSection = () => (
  <section className="relative overflow-hidden bg-white py-[clamp(4rem,8vw,8rem)]">
    <GlowBlobs />
    <div className="relative mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:items-center lg:gap-12">
      <Reveal className="order-2 lg:order-1 lg:col-span-7">
        <div className="relative">
          <div
            aria-hidden
            className="absolute -right-2 -top-2 h-full w-full rounded-[8px] border border-ed-rule"
          />
          <Motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative overflow-hidden rounded-[8px] border-[1.5px] border-ed-ink-soft"
          >
            <img
              src={hero4}
              alt="Joyful road trip with GenZRides"
              loading="lazy"
              className="h-[360px] w-full object-cover md:h-[480px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/65 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center gap-4 rounded-[6px] border border-white/20 bg-ed-ink/55 p-4 backdrop-blur-md">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] border border-ed-gold/40 bg-ed-ink/40">
                <MapPin size={20} className="text-ed-gold" />
              </div>
              <div>
                <p className="font-editorial text-lg font-bold leading-tight text-white">
                  120+ towns &amp; cities
                </p>
                <p className="font-editorial-body text-sm text-white/75">
                  Across Tamil Nadu &amp; beyond
                </p>
              </div>
            </div>
          </Motion.div>
        </div>
      </Reveal>

      <div className="order-1 lg:order-2 lg:col-span-5">
        <Reveal>
          <span className="inline-flex items-center gap-3 font-editorial-mono text-[11px] font-medium uppercase tracking-[0.28em] text-ed-wine">
            <span aria-hidden className="h-px w-8 bg-ed-wine" />
            About GenZRides
          </span>
          <h2 className="mt-4 font-editorial text-[2.25rem] font-bold leading-[1.15] tracking-[-0.02em] text-ed-ink">
            Born on the highways of Tamil Nadu
          </h2>
          <p className="mt-5 max-w-[62ch] font-editorial-body text-[16px] leading-[1.7] text-ed-ink-soft">
            From Trichy to every corner of the state, we&apos;ve spent years
            perfecting the art of the perfect ride — courteous chauffeurs,
            spotless cars and fares that never play games.
          </p>
          <p className="mt-4 max-w-[62ch] font-editorial-body text-[16px] leading-[1.7] text-ed-ink-soft">
            Whether it&apos;s a 4 AM airport run or a week-long temple trail,
            one booking puts a premium car and a professional driver at your door.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-[8px] bg-ed-ink px-6 py-3.5 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
            >
              Our Story <ArrowRight size={16} />
            </Link>
            <Link
              to="/vehicles"
              className="inline-flex items-center gap-2 rounded-[8px] border border-ed-ink-soft px-6 py-3.5 font-editorial-body text-sm font-bold text-ed-ink transition-colors duration-200 hover:bg-ed-parchment"
            >
              Explore Fleet
            </Link>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

const STEPS = [
  {
    n: "01",
    icon: MapPin,
    title: "Tell us where",
    desc: "Enter pickup and drop — smart suggestions find your exact spot in seconds.",
  },
  {
    n: "02",
    icon: CalendarCheck,
    title: "Pick your ride",
    desc: "Choose your car, see the upfront fare and confirm. No haggling, ever.",
  },
  {
    n: "03",
    icon: CarFront,
    title: "Ride in comfort",
    desc: "Track your chauffeur live, sink into a clean cabin and arrive relaxed.",
  },
];

const STEP_SPANS = ["lg:col-span-5", "lg:col-span-4", "lg:col-span-3"];

export const HowItWorks = () => (
  <section className="relative overflow-hidden bg-ed-parchment py-[clamp(4rem,8vw,8rem)]">
    <div className="relative mx-auto w-full max-w-[1280px] px-6">
      <SectionHeading
        eyebrow="The Process"
        title="From search to backseat in three steps"
        sub="Booking a cab takes less than a minute — and the fare is fixed before you confirm."
      />
      <div className="relative grid grid-cols-1 gap-4 lg:grid-cols-12">
        {STEPS.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.08} className={STEP_SPANS[i]}>
            <Motion.div
              {...cardHover}
              className="relative flex h-full flex-col rounded-[8px] border border-ed-rule bg-white p-7 transition-colors duration-200 hover:border-ed-ink-soft/50"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                  <s.icon size={22} className="text-ed-navy" />
                </div>
                <span className="font-editorial text-5xl font-bold leading-none text-ed-rule select-none">
                  {s.n}
                </span>
              </div>
              <h3 className="mt-6 font-editorial text-xl font-bold text-ed-ink">
                {s.title}
              </h3>
              <p className="mt-2 font-editorial-body text-[14px] leading-[1.7] text-ed-ink-soft/80">
                {s.desc}
              </p>
            </Motion.div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
