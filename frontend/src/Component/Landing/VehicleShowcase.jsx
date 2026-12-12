import React, { useRef, useState, useEffect } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Users, Luggage, Snowflake, ArrowRight, Gauge } from "lucide-react";
import { vehicleAPI } from "../../services/endpoints";
import { sedan, innova } from "../../assets/images";
import { Reveal, SectionHeading, GlowBlobs } from "./Reveal";

const imageFor = (vehicle) => {
  if (vehicle?.image) return vehicle.image;
  const name = (vehicle?.name || "").toLowerCase();
  if (name.includes("innova") || name.includes("suv") || name.includes("ertiga"))
    return innova;
  return sedan;
};

const pad = (n) => String(n).padStart(2, "0");

const FleetSkeleton = () => (
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
    <div className="lg:col-span-7">
      <div className="animate-pulse overflow-hidden rounded-[8px] border border-ed-rule bg-white">
        <div className="h-[320px] bg-ed-parchment sm:h-[420px]" />
        <div className="space-y-3 p-6">
          <div className="h-5 w-1/3 rounded bg-ed-parchment" />
          <div className="h-4 w-2/3 rounded bg-ed-parchment" />
        </div>
      </div>
    </div>
    <div className="space-y-3 lg:col-span-5">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-24 animate-pulse rounded-[8px] border border-ed-rule bg-ed-parchment/50"
        />
      ))}
    </div>
  </div>
);

const VehicleShowcase = () => {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["vehicles"],
    queryFn: async () => {
      const { data } = await vehicleAPI.getAll();
      return data;
    },
    enabled: isVisible,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const vehicles = (data?.vehicles || []).filter((v) => v.isActive !== false);
  const active = vehicles.find((v) => v._id === activeId) || vehicles[0] || null;

  return (
    <section
      id="fleet"
      ref={sectionRef}
      className="relative scroll-mt-28 overflow-hidden bg-white py-[clamp(4rem,8vw,8rem)]"
    >
      <GlowBlobs />
      <div className="relative mx-auto w-full max-w-[1280px] px-6">
        <SectionHeading
          eyebrow="The Fleet"
          title="Cars chosen for the road ahead"
          sub="Live pricing straight from our tariff — pick the cabin that fits your journey, from a quick city hatchback to an outstation SUV."
        />

        {isLoading || !active ? (
          <FleetSkeleton />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Featured vehicle — large editorial plate */}
            <Reveal className="lg:col-span-7">
              <div className="relative">
                <div
                  aria-hidden
                  className="absolute -left-2 -top-2 h-full w-full rounded-[8px] border border-ed-rule"
                />
                <div className="relative overflow-hidden rounded-[8px] border-[1.5px] border-ed-ink-soft bg-white">
                  <div className="relative h-[300px] overflow-hidden sm:h-[400px] lg:h-[430px]">
                    <AnimatePresence mode="wait">
                      <Motion.img
                        key={active._id}
                        src={imageFor(active)}
                        alt={active.name}
                        initial={{ opacity: 0, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.42, ease: "easeOut" }}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    </AnimatePresence>
                    <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/80 via-ed-ink/10 to-transparent" />

                    <span className="absolute left-5 top-5 rounded-full border border-white/30 bg-ed-ink/55 px-3 py-1 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                      {pad(vehicles.indexOf(active) + 1)} / {pad(vehicles.length)}
                    </span>
                    {active.isAC && (
                      <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-ed-ink/55 px-3 py-1 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                        <Snowflake size={11} /> AC
                      </span>
                    )}

                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <h3 className="font-editorial text-[clamp(2rem,4vw,2.75rem)] font-bold leading-none tracking-[-0.02em] text-white">
                        {active.name}
                      </h3>
                      <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 font-editorial-mono text-[11px] uppercase tracking-[0.12em] text-white/80">
                        <span className="inline-flex items-center gap-1.5">
                          <Users size={14} className="text-ed-gold" />{" "}
                          {active.seats} seats
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Luggage size={14} className="text-ed-gold" />{" "}
                          {active.luggage} bags
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Gauge size={14} className="text-ed-gold" /> ₹
                          {active.oneWayPerKm}/km
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="font-editorial-mono text-[10px] uppercase tracking-[0.18em] text-ed-ink-soft/50">
                        One-way base fare
                      </p>
                      <p className="mt-1 font-editorial text-2xl font-bold tabular-nums text-ed-ink">
                        ₹
                        {Number(active.oneWayBaseFare ?? 0).toLocaleString(
                          "en-IN",
                        )}
                        <span className="ml-2 font-editorial-body text-sm font-normal text-ed-ink-soft/60">
                          + ₹{active.oneWayPerKm}/km
                        </span>
                      </p>
                    </div>
                    <Link
                      to="/booking"
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[8px] bg-ed-ink px-6 py-3 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
                    >
                      Book this car <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Fleet index — selectable editorial rows */}
            <Reveal delay={0.08} className="lg:col-span-5">
              <div className="flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-ed-rule pb-3">
                  <span className="font-editorial-mono text-[10px] uppercase tracking-[0.24em] text-ed-wine">
                    Fleet index
                  </span>
                  <span className="font-editorial-mono text-[10px] uppercase tracking-[0.14em] text-ed-ink-soft/50">
                    {vehicles.length} available
                  </span>
                </div>

                <ul className="flex flex-1 flex-col divide-y divide-ed-rule">
                  {vehicles.map((v, i) => {
                    const selected = v._id === active._id;
                    return (
                      <li key={v._id} className="flex flex-1">
                        <button
                          type="button"
                          onClick={() => setActiveId(v._id)}
                          aria-pressed={selected}
                          className={`group flex h-full w-full items-center gap-4 py-4 pr-2 text-left transition-colors duration-200 ${
                            selected ? "bg-ed-parchment/50" : "hover:bg-ed-parchment/30"
                          }`}
                        >
                          <span
                            aria-hidden
                            className={`ml-1 h-11 w-[3px] shrink-0 rounded-full transition-colors ${
                              selected
                                ? "bg-ed-wine"
                                : "bg-ed-rule group-hover:bg-ed-ink-soft/40"
                            }`}
                          />
                          <span className="font-editorial-mono text-[11px] tabular-nums text-ed-ink-soft/50">
                            {pad(i + 1)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className={`block truncate font-editorial text-lg font-bold leading-tight transition-colors ${
                                selected ? "text-ed-wine" : "text-ed-ink"
                              }`}
                            >
                              {v.name}
                            </span>
                            <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-editorial-mono text-[10px] uppercase tracking-[0.1em] text-ed-ink-soft/60">
                              <span className="inline-flex items-center gap-1">
                                <Users size={11} /> {v.seats}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Luggage size={11} /> {v.luggage}
                              </span>
                              {v.isAC && (
                                <span className="inline-flex items-center gap-1">
                                  <Snowflake size={11} /> AC
                                </span>
                              )}
                            </span>
                          </span>
                          <span className="shrink-0 text-right">
                            <span className="block font-editorial-mono text-sm font-medium tabular-nums text-ed-ink">
                              ₹{Number(v.oneWayBaseFare ?? 0).toLocaleString("en-IN")}
                            </span>
                            <span className="font-editorial-mono text-[9px] uppercase tracking-[0.1em] text-ed-ink-soft/50">
                              base
                            </span>
                          </span>
                          <ArrowRight
                            size={16}
                            className={`shrink-0 transition-all duration-200 ${
                              selected
                                ? "translate-x-0 text-ed-wine opacity-100"
                                : "-translate-x-1 text-ed-ink-soft/30 opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                            }`}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-4 flex items-start gap-2 rounded-[6px] border border-ed-rule bg-ed-parchment/40 p-3.5">
                  <Gauge size={15} className="mt-0.5 shrink-0 text-ed-navy" />
                  <p className="font-editorial-body text-[12px] leading-[1.6] text-ed-ink-soft/80">
                    Tap a car to preview it. Live per-km rates and base fares come
                    straight from our tariff engine — the same numbers used at
                    checkout.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        )}
      </div>
    </section>
  );
};

export default VehicleShowcase;
