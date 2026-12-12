import React, { useState } from "react";
import SEO from "../../components/SEO";
import { localBusinessJsonLd, breadcrumbJsonLd } from "../../utils/StructuredData";
import { motion as Motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  CarFront,
  ShieldCheck,
  BadgeDollarSign,
  MapPinned,
  Clock3,
  IndianRupee,
  ArrowRight,
  Building2,
  Plane,
  Mountain,
  KeyRound,
  Users,
  Luggage,
  CheckCircle2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { vehicleAPI } from "../../services/endpoints";
import { sedan, innova } from "../../assets/images";
import PageHero from "../../Component/Landing/PageHero";
import { Reveal, SectionHeading, GlowBlobs } from "../../Component/Landing/Reveal";
import { cardHover } from "../../Component/Landing/motion";
import FareNotes from "../../components/shared/FareNotes";
import { hero4 } from "../../assets/images";

const tariffData = [
  {
    id: 1,
    title: "Sedan",
    price: "₹15/km",
    features: ["Comfortable 4 Seater", "AC Included", "Fuel Included", "Driver Bata Extra"],
  },
  {
    id: 2,
    title: "SUV",
    price: "₹20/km",
    features: ["Spacious 7 Seater", "Luxury Interior", "Extra Luggage Space", "Perfect For Family Trips"],
  },
  {
    id: 3,
    title: "Innova Crysta",
    price: "₹21/km",
    features: ["Premium 7 Seater", "Premium AC", "Extra Luggage Space", "Luxurious Interior"],
  },
];

const notes = [
  { icon: MapPinned, text: "Toll fees & interstate permits are extra." },
  { icon: Clock3, text: "Waiting charge ₹2.5/min after 30 mins." },
  { icon: IndianRupee, text: "Driver bata ₹400/day for round trips." },
];

const PACKAGES = [
  {
    icon: Building2,
    name: "City Rides",
    desc: "Point-to-point travel within the city with upfront per-km fares.",
    plans: ["Sedan ₹15/km", "SUV ₹20/km", "Premium ₹25/km"],
  },
  {
    icon: Plane,
    name: "Airport Transfers",
    desc: "Fixed, flight-synced pickups and drops with meet-and-greet service.",
    plans: ["Sedan ₹15/km", "SUV ₹20/km", "Premium ₹25/km"],
  },
  {
    icon: Mountain,
    name: "Outstation",
    desc: "One-way and round-trip intercity journeys in highway-ready cars.",
    plans: ["Sedan ₹15/km", "SUV ₹20/km", "Premium ₹25/km"],
  },
  {
    icon: KeyRound,
    name: "Rentals / Hourly",
    desc: "Chauffeur packs by the hour for shopping, events and full-day plans.",
    plans: ["Sedan ₹15/km", "SUV ₹20/km", "Premium ₹25/km"],
  },
];

const PACKAGE_SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"];

const imageForVehicle = (vehicle, fallback) => {
  if (vehicle?.image) return vehicle.image;
  const name = (vehicle?.name || fallback || "").toLowerCase();
  if (name.includes("innova") || name.includes("suv") || name.includes("ertiga"))
    return innova;
  return sedan;
};

const TariffChart = () => {
  const [activeCard, setActiveCard] = useState(1);

  const { data: liveData } = useQuery({
    queryKey: ["vehicles"],
    queryFn: async () => {
      const { data } = await vehicleAPI.getAll();
      return data;
    },
  });
  const liveVehicles = (liveData?.vehicles || []).filter((v) => v.isActive !== false);

  return (
    <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
      <SEO
        title="Cab Tariff Chart — Sedan, SUV & Premium Per-Km Fares"
        description="Transparent cab tariff: Sedan from ₹15/km, SUV ₹20/km, Innova ₹21/km. No hidden charges. City, airport, outstation and rental fares."
        keywords="cab tariff, one way taxi fare, round trip cab fare, one way drop price, taxi fare per km Tamil Nadu, sedan SUV fare rates, outstation taxi price"
        path="/tariff"
        jsonLd={localBusinessJsonLd}
        breadcrumbs={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Tariff", path: "/tariff" }])}
      />
      <PageHero
        eyebrow="Transparent Pricing"
        title="Cab tariff plans"
        sub="Affordable pricing with no hidden charges. Choose your perfect ride for city, airport, and outstation travel."
        img={hero4}
      />

      {/* Live fleet pricing (backend data, static fallback) */}
      <section className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]">
        <GlowBlobs />
        <div className="relative mx-auto w-full max-w-[1280px] px-6">
          <SectionHeading
            eyebrow="Live Fleet Fares"
            title="Straight from our tariff engine"
            sub="Base fares and per-km rates exactly as configured for each vehicle."
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(liveVehicles.length > 0
              ? liveVehicles.map((v) => ({
                  key: v._id,
                  name: v.name,
                  img: imageForVehicle(v),
                  oneWayBase: v.oneWayBaseFare,
                  roundTripBase: v.roundTripBaseFare,
                  oneWayPerKm: v.oneWayPerKm,
                  roundTripPerKm: v.roundTripPerKm ?? null,
                  oneWayBaseKm: v.oneWayBaseKm ?? 0,
                  roundTripBaseKm: v.roundTripBaseKm ?? 0,
                  seats: v.seats,
                  luggage: v.luggage,
                }))
              : tariffData.map((t) => ({
                  key: t.id,
                  name: t.title,
                  img: imageForVehicle({ name: t.title }),
                  oneWayBase: null,
                  roundTripBase: null,
                  oneWayPerKm: t.price.replace("/km", ""),
                  roundTripPerKm: null,
                  oneWayBaseKm: 0,
                  roundTripBaseKm: 0,
                  seats: null,
                  luggage: null,
                }))
            ).map((row, i) => (
              <Reveal key={row.key} delay={(i % 3) * 0.08} className="h-full">
                <Motion.div
                  {...cardHover}
                  className="group flex h-full flex-col overflow-hidden rounded-[8px] border border-ed-rule bg-white transition-colors duration-200 hover:border-ed-ink-soft/50"
                >
                  <div className="relative h-44 overflow-hidden sm:h-48">
                    <img
                      src={row.img}
                      alt={`${row.name} cab tariff Tamil Nadu ${row.oneWayPerKm}/km`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/80 via-ed-ink/10 to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5">
                      <p className="font-editorial text-xl font-bold text-white">
                        {row.name}
                      </p>
                      <div className="mt-1.5 flex items-center gap-3 font-editorial-mono text-[10px] uppercase tracking-[0.1em] text-white/80">
                        {row.seats != null && (
                          <span className="inline-flex items-center gap-1">
                            <Users size={11} className="text-ed-gold" /> {row.seats} seats
                          </span>
                        )}
                        {row.luggage != null && (
                          <span className="inline-flex items-center gap-1">
                            <Luggage size={11} className="text-ed-gold" /> {row.luggage} bags
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    {row.oneWayBase != null ? (
                      <div className="flex-1 space-y-3">
                        <div className="flex items-end justify-between">
                          <div>
                            <p className="font-editorial-mono text-[9px] uppercase tracking-[0.14em] text-ed-ink-soft/50">
                              One-way
                            </p>
                            <p className="mt-0.5 font-editorial text-xl font-bold tabular-nums text-ed-ink">
                              ₹{row.oneWayBase?.toLocaleString("en-IN")}
                              <span className="ml-1.5 font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">
                                base
                              </span>
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-editorial-mono text-[9px] uppercase tracking-[0.14em] text-ed-ink-soft/50">
                              per km
                            </p>
                            <p className="font-editorial-mono text-base font-medium tabular-nums text-ed-wine">
                              ₹{row.oneWayPerKm}
                            </p>
                          </div>
                        </div>
                        {row.oneWayBaseKm > 0 && (
                          <p className="font-editorial-body text-[11px] text-ed-ink-soft/60">
                            Includes {row.oneWayBaseKm} km
                          </p>
                        )}

                        <div className="border-t border-ed-rule" />

                        <div className="flex items-end justify-between">
                          <div>
                            <p className="font-editorial-mono text-[9px] uppercase tracking-[0.14em] text-ed-ink-soft/50">
                              Round-trip
                            </p>
                            <p className="mt-0.5 font-editorial text-xl font-bold tabular-nums text-ed-ink">
                              ₹{row.roundTripBase?.toLocaleString("en-IN")}
                              <span className="ml-1.5 font-editorial-body text-[11px] font-normal text-ed-ink-soft/60">
                                base
                              </span>
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-editorial-mono text-[9px] uppercase tracking-[0.14em] text-ed-ink-soft/50">
                              per km
                            </p>
                            <p className="font-editorial-mono text-base font-medium tabular-nums text-ed-wine">
                              ₹{row.roundTripPerKm ?? row.oneWayPerKm}
                            </p>
                          </div>
                        </div>
                        {row.roundTripBaseKm > 0 && (
                          <p className="font-editorial-body text-[11px] text-ed-ink-soft/60">
                            Includes {row.roundTripBaseKm} km
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="flex-1 text-center">
                        <p className="font-editorial text-2xl font-bold tabular-nums text-ed-wine">
                          ₹{row.oneWayPerKm}
                        </p>
                        <p className="font-editorial-mono text-[10px] uppercase tracking-[0.12em] text-ed-ink-soft/60">
                          per km
                        </p>
                      </div>
                    )}

                    <Link
                      to="/booking"
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-[6px] border border-ed-ink-soft px-5 py-2.5 font-editorial-body text-sm font-bold text-ed-ink transition-colors duration-200 hover:bg-ed-parchment"
                    >
                      Book now <ArrowRight size={15} />
                    </Link>
                  </div>
                </Motion.div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1} className="mt-10">
            <FareNotes variant="editorial" />
          </Reveal>
        </div>
      </section>

      {/* Packages */}
      <section className="relative overflow-hidden bg-ed-parchment py-[clamp(3.5rem,7vw,6rem)]">
        <div className="relative mx-auto w-full max-w-[1280px] px-6">
          <SectionHeading
            eyebrow="Packages"
            title="One tariff, every journey"
            sub="The same honest per-km rates across city rides, airport transfers, outstation trips and rentals."
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
            {PACKAGES.map((p, i) => (
              <Reveal key={p.name} delay={i * 0.06} className={PACKAGE_SPANS[i]}>
                <Motion.div
                  {...cardHover}
                  className="flex h-full flex-col rounded-[8px] border border-ed-rule bg-white p-7 transition-colors duration-200 hover:border-ed-ink-soft/50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                      <p.icon size={22} className="text-ed-navy" />
                    </div>
                    <span className="font-editorial-mono text-[10px] uppercase tracking-[0.2em] text-ed-ink-soft/40">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 font-editorial text-xl font-bold text-ed-ink">
                    {p.name}
                  </h3>
                  <p className="mt-2 font-editorial-body text-[14px] leading-[1.7] text-ed-ink-soft/80">
                    {p.desc}
                  </p>
                  <ul className="mt-4 flex-1 space-y-1.5">
                    {p.plans.map((plan) => (
                      <li
                        key={plan}
                        className="flex items-center gap-2 font-editorial-mono text-[11px] text-ed-ink-soft"
                      >
                        <CheckCircle2 size={13} className="shrink-0 text-ed-navy" /> {plan}
                      </li>
                    ))}
                  </ul>
                </Motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Vehicle tariff cards (existing data) */}
      <section className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]">
        <div className="relative mx-auto w-full max-w-[1280px] px-6">
          <SectionHeading
            eyebrow="Vehicle-wise"
            title="Pick your cabin"
            sub="Starting per-km fares with everything that matters included."
          />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {tariffData.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.08} className="h-full">
                <Motion.div
                  {...cardHover}
                  onClick={() => setActiveCard(item.id)}
                  className={`relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[8px] border bg-white transition-colors duration-200 ${
                    activeCard === item.id
                      ? "border-ed-wine"
                      : "border-ed-rule hover:border-ed-ink-soft/50"
                  }`}
                >
                  <div
                    className={`border-b border-ed-rule p-7 text-center ${
                      activeCard === item.id ? "bg-ed-parchment/70" : "bg-ed-parchment/30"
                    }`}
                  >
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[6px] border border-ed-rule bg-white">
                      {item.id === 1 && <CarFront size={26} className="text-ed-navy" />}
                      {item.id === 2 && <ShieldCheck size={26} className="text-ed-navy" />}
                      {item.id === 3 && <BadgeDollarSign size={26} className="text-ed-navy" />}
                    </div>
                    <h3 className="font-editorial text-2xl font-bold text-ed-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 font-editorial-mono text-lg font-medium tabular-nums text-ed-wine">
                      {item.price}
                    </p>
                    <span className="mt-1 block font-editorial-mono text-[9px] uppercase tracking-[0.16em] text-ed-ink-soft/50">
                      Starting price
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <ul className="mb-6 flex-1 space-y-3">
                      {item.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 font-editorial-body text-[13.5px] leading-[1.6] text-ed-ink-soft"
                        >
                          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-ed-navy" />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <Link
                      to="/booking"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-ed-ink px-6 py-3 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
                    >
                      Book now <ArrowRight size={16} />
                    </Link>
                  </div>
                </Motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Fare explanation + extra charges (existing notes, verbatim) */}
      <section className="relative overflow-hidden bg-ed-parchment py-[clamp(3.5rem,7vw,6rem)]">
        <div className="relative mx-auto w-full max-w-[1280px] px-6">
          <SectionHeading
            eyebrow="No surprises"
            title="How your fare works"
            sub="Distance fare plus base fare. Everything else is listed here — read before confirming your booking."
          />
          <div className="grid gap-4 md:grid-cols-3">
            {notes.map((note, index) => (
              <Reveal key={index} delay={index * 0.07}>
                <div className="flex h-full flex-col rounded-[8px] border border-ed-rule bg-white p-6">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                    <note.icon size={20} className="text-ed-navy" />
                  </div>
                  <p className="font-editorial-body text-[14px] leading-[1.7] text-ed-ink-soft/80">
                    {note.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10">
            <div className="rounded-[8px] border border-ed-rule bg-white p-7 text-center sm:p-10">
              <h3 className="font-editorial text-2xl font-bold leading-tight text-ed-ink sm:text-3xl">
                Transparent pricing, always
              </h3>
              <p className="mx-auto mt-2 max-w-[58ch] font-editorial-body text-[15px] leading-[1.7] text-ed-ink-soft/80">
                The fare you confirm is the fare you pay — tolls, permits and waiting
                extras are the only additions, listed above.
              </p>
              <Link
                to="/booking"
                className="mt-6 inline-flex items-center gap-2 rounded-[6px] bg-ed-ink px-7 py-3.5 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
              >
                Book your ride <ArrowRight size={17} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
};

export default TariffChart;
