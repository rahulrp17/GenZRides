import React, { useState, useRef } from "react";
import { motion as Motion, useInView } from "framer-motion";
import {
  Car,
  Users,
  ArrowRightLeft,
  Timer,
  Wallet,
  Receipt,
  Route,
  MapPinned,
  ShieldCheck,
  Sparkles,
  Clock3,
  Phone,
} from "lucide-react";

const TABS = [
  {
    id: "oneway",
    label: "One-Way (Drop)",
    icon: Car,
    badge: "130 km/day min",
    included:
      "Base fare + distance beyond included km at per-km rate. Minimum billing 130 km per calendar day. Toll & interstate permit at actuals.",
    formula:
      "Total = Base Fare + (chargeable km × per-km) + Driver Bata + Waiting (after 30m) + Toll/Permit",
    bullets: [
      "Minimum: max(actual km, 130 × days)",
      "Total running = travelled × 1 leg",
      "Chargeable = running − base km (0 if ≤ base km)",
    ],
  },
  {
    id: "roundtrip",
    label: "Round Trip",
    icon: ArrowRightLeft,
    badge: "250 km/day · 400 BLR",
    included:
      "Out + return counted. Bengaluru round trips bill 300 km/day, others 250 km/day. Toll, permit, waiting & night not charged.",
    formula:
      "Total = Base Fare + (chargeable km × per-km) + Bata (always ₹400/day × days)",
    bullets: [
      "Running = travelled × 2 legs",
      "Bata is always ₹400/day — 400 km slab never applies",
      "No charge for waiting and night on round trips",
    ],
  },
  {
    id: "extras",
    label: "Driver & Extras",
    icon: Wallet,
    badge: "₹400 / ₹600",
    included:
      "Driver bata covers stay & food. Waiting is one-way only, first 30 min free. State permits & tolls are one-way only, at actuals.",
    formula: "Bata: ₹400/day · ₹600/day only if one-way running > 400 km · Waiting: ₹2.5/min after 30 min",
    bullets: [
      "Bata per-vehicle override if set, else ₹600 high slab",
      "Waiting: billable = max(0, waited − 30) × per-min",
      "Night/airport = 0 on round-trip",
    ],
  },
];

const RULES = [
  {
    icon: Route,
    title: "Minimum billed km",
    desc: "One-way 130 km/day · Round-trip 250 km/day · Bengaluru round-trip 300 km/day. Short rides are billed to the minimum.",
  },
  {
    icon: Wallet,
    title: "Driver bata",
    desc: "₹400/day standard. One-way only: ₹600/day when total running > 400 km (per-vehicle override respected). Round-trip always ₹400/day.",
  },
  {
    icon: Clock3,
    title: "Waiting",
    desc: "One-way only. First 30 min free (food halt). Thereafter ₹2.5/min on per-vehicle rate. Round-trip has no waiting charge.",
  },
  {
    icon: Receipt,
    title: "Toll & permit",
    desc: "One-way only, at actuals. Round-trip pre-includes route costs — no extra toll/permit line.",
  },
  {
    icon: MapPinned,
    title: "Calendar day",
    desc: "1 day = midnight to midnight. Multi-day round-trip = days × per-day minimum & bata.",
  },
  {
    icon: Timer,
    title: "Cancellation",
    desc: "Post-arrival cancel (driver at pickup) → ₹300. Tolls & permits are always extra at actuals for one-way.",
  },
  {
    icon: Users,
    title: "Capacity",
    desc: "Sedan 4 pax / 3 bags · SUV/Innova 6-7 pax / 4-5 bags · Tempo 12 pax / 8 bags. AC included.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent fare",
    desc: "Base + distance + listed extras only. No hidden fees — confirm price is pay price.",
  },
];

const RULE_SPANS = [
  "lg:col-span-5",
  "lg:col-span-4",
  "lg:col-span-3",
  "lg:col-span-3",
  "lg:col-span-4",
  "lg:col-span-5",
  "lg:col-span-4",
  "lg:col-span-8",
];

const BookingTariff = () => {
  const [active, setActive] = useState("oneway");
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const tab = TABS.find((t) => t.id === active);

  return (
    <section
      ref={ref}
      className="relative w-full overflow-hidden bg-white py-[clamp(4rem,8vw,8rem)]"
    >
      <div className="relative mx-auto w-full max-w-[1280px] px-6">
        {/* Heading */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-3 font-editorial-mono text-[11px] font-medium uppercase tracking-[0.28em] text-ed-wine">
            <span aria-hidden className="h-px w-8 bg-ed-wine" />
            <Sparkles size={12} /> Transparent pricing
          </span>
          <h2 className="mt-4 font-editorial text-[2.25rem] font-bold leading-[1.15] tracking-[-0.02em] text-ed-ink sm:text-[2.5rem]">
            Booking tariff &amp; charges
          </h2>
          <p className="mt-4 max-w-[68ch] font-editorial-body text-[16px] leading-[1.7] text-ed-ink-soft">
            Same engine as your live fare. One-way and round-trip share one
            formula — round-trip just skips extras.{" "}
            <span className="hidden sm:inline">Need an estimate? </span>
            <a
              href="tel:+919342830199"
              className="inline-flex items-center gap-1.5 font-bold text-ed-wine transition-colors duration-200 hover:text-ed-ink"
            >
              <Phone size={14} /> +91 93428 30199
            </a>
          </p>
          <div aria-hidden className="mt-6 h-px w-full bg-ed-rule" />
        </div>

        {/* Tabs — stacked mobile, 3-tier desktop with highlighted centre */}
        <div className="mt-8 grid grid-cols-1 gap-2 sm:mt-10 sm:grid-cols-3 sm:gap-3">
          {TABS.map((t) => {
            const isActive = t.id === active;
            const isPopular = t.id === "roundtrip";
            return (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={`relative flex items-center justify-between gap-2 rounded-[8px] border px-5 py-3.5 text-left font-editorial-body text-sm font-bold transition-colors duration-200 sm:justify-center sm:text-center ${
                  isActive
                    ? "border-ed-wine bg-ed-parchment text-ed-ink"
                    : isPopular
                      ? "border-ed-wine/30 bg-ed-parchment/60 text-ed-ink-soft hover:border-ed-wine/60"
                      : "border-ed-rule bg-white text-ed-ink-soft hover:border-ed-ink-soft/50"
                }`}
              >
                {isPopular && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-ed-gold px-2.5 py-0.5 font-editorial-mono text-[9px] font-medium uppercase tracking-[0.14em] text-ed-ink">
                    Most Booked
                  </span>
                )}
                <span className="flex items-center gap-2.5">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border ${
                      isActive
                        ? "border-ed-wine/30 bg-white"
                        : "border-ed-rule bg-ed-parchment"
                    }`}
                  >
                    <t.icon size={16} className="text-ed-navy" />
                  </span>
                  {t.label}
                </span>
                <span
                  className={`shrink-0 rounded-[4px] border px-2 py-1 font-editorial-mono text-[9px] font-medium uppercase tracking-[0.1em] ${
                    isActive
                      ? "border-ed-wine/30 bg-white text-ed-wine"
                      : "border-ed-rule bg-white text-ed-ink-soft/60"
                  }`}
                >
                  {t.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active panel */}
        <Motion.div
          key={active}
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.42, ease: "easeOut" }}
          className="mt-6 grid gap-4 lg:grid-cols-2 sm:mt-8"
        >
          <div className="relative overflow-hidden rounded-[8px] border border-ed-rule bg-white p-6 sm:p-7">
            <div className="mb-3 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                <tab.icon size={18} className="text-ed-navy" />
              </span>
              <h3 className="font-editorial text-lg font-bold text-ed-ink">
                What&apos;s included
              </h3>
            </div>
            <p className="font-editorial-body text-sm leading-[1.7] text-ed-ink-soft">
              {tab.included}
            </p>
            <ul className="mt-4 space-y-2">
              {tab.bullets.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-2 font-editorial-body text-sm text-ed-ink-soft/80"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ed-wine" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative overflow-hidden rounded-[8px] border border-ed-rule bg-ed-parchment p-6 sm:p-7">
            <h3 className="font-editorial text-lg font-bold text-ed-ink">
              How we calculate
            </h3>
            <div className="mt-3 inline-flex items-start rounded-[6px] border border-ed-rule bg-white px-4 py-3">
              <code className="break-words font-editorial-mono text-[11px] leading-[1.7] text-ed-ink sm:text-xs">
                {tab.formula}
              </code>
            </div>
            <p className="mt-3 font-editorial-mono text-[10px] uppercase tracking-[0.08em] text-ed-ink-soft/60">
              Base ={" "}
              <span className="text-ed-ink">
                {tab.id === "roundtrip" ? "roundTripBaseFare" : "oneWayBaseFare"}
              </span>{" "}
              · Per-km ={" "}
              <span className="text-ed-ink">
                {tab.id === "roundtrip" ? "roundTripPerKm" : "oneWayPerKm"}
              </span>{" "}
              · legs ={" "}
              <span className="text-ed-ink">
                {tab.id === "roundtrip" ? "2" : "1"}
              </span>
            </p>
          </div>
        </Motion.div>

        {/* Rules grid — asymmetric */}
        <div className="mt-10">
          <h3 className="font-editorial text-xl font-bold text-ed-ink">
            Note — fare rules
          </h3>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
            {RULES.map((r, i) => (
              <Motion.div
                key={r.title}
                initial={{ opacity: 0, y: 16 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.42, delay: i * 0.04 }}
                className={`group rounded-[8px] border border-ed-rule bg-white p-5 transition-colors duration-200 hover:border-ed-ink-soft/50 ${RULE_SPANS[i]}`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                  <r.icon size={18} className="text-ed-navy" />
                </div>
                <h4 className="mt-3 font-editorial text-sm font-bold text-ed-ink">
                  {r.title}
                </h4>
                <p className="mt-1.5 font-editorial-body text-[13px] leading-[1.7] text-ed-ink-soft/80">
                  {r.desc}
                </p>
              </Motion.div>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center font-editorial-mono text-[10px] uppercase tracking-[0.1em] text-ed-ink-soft/50">
          Night window 22:00–06:00 · Airport surcharge 10% · Vehicle isActive
          only · Prices from live tariff engine
        </p>
      </div>
    </section>
  );
};

export default BookingTariff;
