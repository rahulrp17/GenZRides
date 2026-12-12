import React from "react";
import { motion as Motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { Plane, ArrowRight, Radar } from "lucide-react";
import {
  ChennaiAirport,
  BangaloreAirport,
  CoimbatoreAirport,
  TrichyAirport,
  MaduraiAirport,
} from "../../assets/images";
import { Reveal, SectionHeading, GlowBlobs } from "./Reveal";
import { cardHover } from "./motion";

const AIRPORTS = [
  {
    city: "Chennai",
    code: "MAA",
    img: ChennaiAirport,
    tag: "Busiest Hub",
    note: "Flight-tracked pickups at both terminals",
    desc: "Meet-and-greet service day and night, 45 minutes of free waiting included.",
  },
  {
    city: "Bangalore",
    code: "BLR",
    img: BangaloreAirport,
    tag: "Tech Corridor",
    note: "Red-eye arrival specialists",
    desc: "KIAB transfers timed to your landing — your chauffeur waits, even when flights don't.",
  },
  {
    city: "Coimbatore",
    code: "CJB",
    img: CoimbatoreAirport,
    tag: "On-Time Promise",
    note: "4 AM departures ready",
    desc: "Buffer-planned routing with early-morning and late-night CJB runs.",
  },
  {
    city: "Trichy",
    code: "TRZ",
    img: TrichyAirport,
    tag: "Home Base",
    note: "Fastest city pickups",
    desc: "Our home airport — the fastest airport pickups in the city, guaranteed.",
  },
  {
    city: "Madurai",
    code: "IXM",
    img: MaduraiAirport,
    tag: "Temple Gateway",
    note: "Onward to Rameshwaram",
    desc: "Land and glide straight to the temple city or onward to Rameshwaram.",
  },
];

const AirportTransfers = () => (
  <section className="relative overflow-hidden bg-white py-[clamp(4rem,8vw,8rem)]">
    <GlowBlobs />
    <div className="relative mx-auto w-full max-w-[1280px] px-6">
      <SectionHeading
        eyebrow="Airport Transfers"
        title="Never miss a flight again"
        sub="Flight-tracked airport taxis across Tamil Nadu & Bangalore, synced to landing delays and staffed by chauffeurs who know the terminals."
      />

      <Reveal>
        <Swiper
          modules={[Autoplay, Pagination]}
          autoplay={{ delay: 3200, disableOnInteraction: false, pauseOnMouseEnter: true }}
          pagination={{ clickable: true }}
          loop
          spaceBetween={16}
          slidesPerView={1}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="ed-swiper routes-swiper !pb-10 !pt-2"
        >
          {AIRPORTS.map((a) => (
            <SwiperSlide key={a.code} className="h-auto">
              <Motion.div
                {...cardHover}
                className="group relative flex h-full flex-col overflow-hidden rounded-[8px] border border-ed-rule bg-white transition-colors duration-200 hover:border-ed-ink-soft/50"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={a.img}
                    alt={`${a.city} Airport taxi`}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/55 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full border border-white/30 bg-ed-ink/55 px-2.5 py-1 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                    {a.code}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full border border-ed-gold/50 bg-ed-ink/55 px-2.5 py-1 font-editorial-mono text-[9px] font-medium uppercase tracking-[0.14em] text-ed-gold backdrop-blur-sm">
                    {a.tag}
                  </span>
                </div>
                <div className="relative flex flex-1 flex-col p-5">
                  <p className="flex items-center gap-1.5 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ed-wine">
                    <Plane size={12} /> {a.city} Airport
                  </p>
                  <h3 className="mt-1.5 font-editorial text-[24px] font-bold leading-tight text-ed-ink">
                    {a.city} Taxi
                  </h3>
                  <span className="mt-2 inline-flex items-center gap-1.5 self-start rounded-[4px] border border-ed-rule bg-ed-parchment px-2 py-1 font-editorial-mono text-[10px] text-ed-ink-soft">
                    <Radar size={10} className="text-ed-navy" /> {a.note}
                  </span>
                  <p className="mt-3 flex-1 font-editorial-body text-[13px] leading-[1.7] text-ed-ink-soft/80">
                    {a.desc}
                  </p>
                  <div className="mt-4 flex gap-2 border-t border-ed-rule pt-4">
                    <Link
                      to={`/airport/${a.city.toLowerCase()}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[6px] border border-ed-ink-soft px-3 py-2.5 font-editorial-body text-[12px] font-bold text-ed-ink transition-colors duration-200 hover:bg-ed-parchment"
                    >
                      View Details
                      <ArrowRight size={13} />
                    </Link>
                    <Link
                      to="/booking"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[6px] bg-ed-ink px-3 py-2.5 font-editorial-body text-[12px] font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
                    >
                      <Plane size={13} /> Book cab
                    </Link>
                  </div>
                </div>
              </Motion.div>
            </SwiperSlide>
          ))}
        </Swiper>
      </Reveal>
    </div>
  </section>
);

export default AirportTransfers;
