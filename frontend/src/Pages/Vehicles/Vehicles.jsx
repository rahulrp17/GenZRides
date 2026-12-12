import React, { useRef } from "react";
import SEO from "../../components/SEO";
import { localBusinessJsonLd, breadcrumbJsonLd } from "../../utils/StructuredData";
import { motion as Motion, useInView } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  CarFront,
  Users,
  Snowflake,
  Fuel,
  ShieldCheck,
  BadgeIndianRupee,
  Luggage,
  ArrowRight,
  Gauge,
} from "lucide-react";
import sedan from "../../assets/images/sedan.jpg";
import innova from "../../assets/images/innova.jpg";
import SUV from "../../assets/images/SUV.jpg";
import TempoTraveller from "../../assets/images/TempoTraveller.jpg";
import { hero2 } from "../../assets/images";
import { Link } from "react-router-dom";
import { vehicleAPI } from "../../services/endpoints";
import PageHero from "../../Component/Landing/PageHero";
import { Reveal, SectionHeading, GlowBlobs } from "../../Component/Landing/Reveal";

const vehicles = [
  {
    name: "Sedan",
    image: sedan,
    seats: "4 Seats",
    luggage: "3 Bags",
    ac: "AC",
    fuel: "Diesel",
    price: "₹12/km",
    desc: "Comfortable rides for city & outstation travel.",
  },
  {
    name: "SUV",
    image: SUV,
    seats: "7 Seats",
    luggage: "5 Bags",
    ac: "AC",
    fuel: "Diesel",
    price: "₹18/km",
    desc: "Perfect for family trips and group travel.",
  },
  {
    name: "Innova Crysta",
    image: innova,
    seats: "7 Seats",
    luggage: "6 Bags",
    ac: "Premium AC",
    fuel: "Diesel",
    price: "₹20/km",
    desc: "Premium luxury cab with spacious interiors.",
  },
  {
    name: "Tempo Traveller",
    image: TempoTraveller,
    seats: "7 Seats",
    luggage: "6 Bags",
    ac: "Premium AC",
    fuel: "Diesel",
    price: "₹20/km",
    desc: "Premium luxury cab with spacious interiors.",
  },
  {
    name: "Mini",
    image: hero2,
    seats: "4 Seats",
    luggage: "3 Bags",
    ac: "AC",
    fuel: "Diesel",
    price: "₹12/km",
    desc: "Comfortable rides for city & outstation travel.",
  },
];

const imageForVehicle = (vehicle, fallback) => {
  if (vehicle?.image) return vehicle.image;
  const name = (vehicle?.name || fallback || "").toLowerCase();
  if (name.includes("innova") || name.includes("suv") || name.includes("sedan") || name.includes("tempo traveller"))
    return innova;
  return sedan;
};

const cardVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: Math.min(i, 5) * 0.06, duration: 0.42, ease: "easeOut" },
  }),
};

const VehicleCard = ({ vehicle, index, isInView }) => (
  <Motion.div
    custom={index}
    variants={cardVariants}
    initial="hidden"
    animate={isInView ? "visible" : "hidden"}
    whileHover={{ y: -4 }}
    transition={{ duration: 0.2, ease: "easeOut" }}
    className="group flex h-full flex-col overflow-hidden rounded-[8px] border border-ed-rule bg-white transition-colors duration-200 hover:border-ed-ink-soft/50"
  >
    <div className="relative h-64 overflow-hidden">
      <img
        src={vehicle.image}
        alt={vehicle.name}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/80 via-ed-ink/10 to-transparent" />
      <div className="absolute bottom-5 left-5 right-5">
        <h3 className="font-editorial text-2xl font-bold text-white">
          {vehicle.name}
        </h3>
        <p className="mt-1 font-editorial-body text-[13px] leading-[1.6] text-white/75">
          {vehicle.desc}
        </p>
      </div>
    </div>

    <div className="flex flex-1 flex-col p-6">
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        {[
          { icon: Users, label: vehicle.seats },
          { icon: Luggage, label: vehicle.luggage },
          { icon: Snowflake, label: vehicle.ac },
          { icon: Fuel, label: "Diesel" },
        ].map((row, i) => (
          <div
            key={i}
            className="flex items-center gap-2 font-editorial-mono text-[10px] uppercase tracking-[0.1em] text-ed-ink-soft/80"
          >
            <row.icon size={15} className="text-ed-navy" />
            <span>{row.label}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-ed-rule pt-4 font-editorial-body text-[12.5px] text-ed-ink-soft/80">
        <ShieldCheck size={15} className="shrink-0 text-ed-navy" />
        Professional driver included
      </div>

      <Link
        to="/booking"
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-ed-ink px-5 py-3 font-editorial-body text-sm font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
      >
        Book your ride <ArrowRight size={15} />
      </Link>
    </div>
  </Motion.div>
);

const AttachVehicle = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  const { data: liveData } = useQuery({
    queryKey: ["vehicles"],
    queryFn: async () => {
      const { data } = await vehicleAPI.getAll();
      return data;
    },
  });
  const liveVehicles = (liveData?.vehicles || []).filter((v) => v.isActive !== false);

  // Live backend fleet first; existing catalogue as the offline fallback.
  const displayVehicles =
    liveVehicles.length > 0
      ? liveVehicles.map((v) => ({
          name: v.name,
          image: imageForVehicle(v),
          seats: `${v.seats ?? 4} Seats`,
          luggage: `${v.luggage ?? 2} Bags`,
          ac: v.isAC ? "AC" : "Non-AC",
          fuel: "Petrol",
          price: `₹${Number(v.oneWayBaseFare ?? 0).toLocaleString("en-IN")} base`,
          perKm:
            v.oneWayPerKm != null || v.roundTripPerKm != null
              ? `₹${v.oneWayPerKm ?? "—"}/km one-way · ₹${v.roundTripPerKm ?? "—"}/km round`
              : null,
          desc: v.description || "Chauffeur-driven comfort for every trip.",
        }))
      : vehicles;

  return (
    <main className="overflow-x-clip bg-white font-editorial-body text-ed-ink">
      <SEO
        title="Our Fleet — Sedan, SUV & Premium Cabs"
        description="Choose your perfect ride: AC sedans, spacious SUVs and premium cars with professional drivers. Upfront fares, Tamil Nadu-wide service."
        keywords="sedan taxi, SUV cab booking, one way drop cab, round trip sedan SUV taxi, premium cars hire, Innova taxi Tamil Nadu"
        path="/vehicles"
        jsonLd={localBusinessJsonLd}
        breadcrumbs={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Our Fleet", path: "/vehicles" }])}
      />
      <PageHero
        eyebrow="Our Fleet"
        title="Choose your perfect ride"
        sub="Affordable rides, premium comfort, and professional drivers — crafted for your smooth travel experience."
        img={hero2}
      />

      <section
        ref={ref}
        className="relative overflow-hidden bg-white py-[clamp(3.5rem,7vw,6rem)]"
      >
        <GlowBlobs />
        <div className="relative mx-auto w-full max-w-[1280px] px-6">
          <SectionHeading
            eyebrow="Fleet index"
            title="Cars chosen for the road ahead"
            sub="Sedans for the city, spacious MUVs for the highway — every cabin air-conditioned and chauffeur-driven."
          />

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {displayVehicles.map((vehicle, index) => (
              <VehicleCard
                key={vehicle.name}
                vehicle={vehicle}
                index={index}
                isInView={isInView}
              />
            ))}
          </div>

          <Reveal className="mt-12">
            <div className="flex flex-col gap-4 rounded-[8px] border border-ed-rule bg-ed-parchment/50 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 font-editorial-body text-sm font-bold text-ed-ink">
                <CarFront size={20} className="text-ed-navy" />
                Trusted by 10,000+ happy customers across Tamil Nadu
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-editorial-mono text-[10px] uppercase tracking-[0.1em] text-ed-ink-soft/70">
                <span className="inline-flex items-center gap-1.5">
                  <Luggage size={13} className="text-ed-navy" /> Ample luggage space
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Gauge size={13} className="text-ed-navy" /> Climate-controlled
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BadgeIndianRupee size={13} className="text-ed-navy" /> Upfront fares
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
};

export default AttachVehicle;
