import React from "react";
import { motion as Motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import {
  MapPin,
  ArrowRight,
  Building2,
  Plane,
  Mountain,
  KeyRound,
  Route as RouteIcon,
  Eye,
  Wallet,
} from "lucide-react";
import {
  ChennaiBangalore,
  TrichyChennai,
  CoimbatoreOoty,
  ChennaiMadurai,
  ChennaiRameshwaram,
  ChennaiCoimbatore,
  MaduraiRameshwaram,
  CoimbatoreSalem,
} from "../../assets/images";
import { Reveal, SectionHeading, GlowBlobs } from "./Reveal";
import { cardHover } from "./motion";
import FareNotes from "../../components/shared/FareNotes";

const slugOf = (from, to) => `${from.toLowerCase()}-to-${to.toLowerCase()}`;

const ROUTES = [
  {
    from: "Chennai",
    to: "Bangalore",
    tag: "Most Booked",
    img: ChennaiBangalore,
    note: "One-way & round-trip cabs on NH-48",
    distance: "≈ 354 km",
    fare: "≈ ₹5,719",
  },
  {
    from: "Chennai",
    to: "Madurai",
    tag: "Temple Trail",
    img: ChennaiMadurai,
    note: "Comfortable long-distance cruising",
    distance: "≈ 451 km",
    fare: "≈ ₹7,361",
  },
  {
    from: "Coimbatore",
    to: "Ooty",
    tag: "Hill Escape",
    img: CoimbatoreOoty,
    note: "Ghat-ready cars with expert drivers",
    distance: "≈ 90 km",
    fare: "≈ ₹2,350",
  },
  {
    from: "Trichy",
    to: "Chennai",
    tag: "Business Run",
    img: TrichyChennai,
    note: "On-time airport & city transfers",
    distance: "≈ 326 km",
    fare: "≈ ₹5,289",
  },
  {
    from: "Chennai",
    to: "Rameshwaram",
    tag: "Pilgrim Special",
    img: ChennaiRameshwaram,
    note: "Temple-run comfort all the way",
    distance: "≈ 554 km",
    fare: "≈ ₹8,908",
  },
  {
    from: "Chennai",
    to: "Coimbatore",
    tag: "Cross-State",
    img: ChennaiCoimbatore,
    note: "Ghat-aware drivers with refreshment stops",
    distance: "≈ 503 km",
    fare: "≈ ₹8,149",
  },
  {
    from: "Madurai",
    to: "Rameshwaram",
    tag: "Coastal Run",
    img: MaduraiRameshwaram,
    note: "Temple trail through the Pamban bridge",
    distance: "≈ 173 km",
    fare: "≈ ₹2,989",
  },
  {
    from: "Coimbatore",
    to: "Salem",
    tag: "Quick Hop",
    img: CoimbatoreSalem,
    note: "Brisk highway sprints, day and night",
    distance: "≈ 166 km",
    fare: "≈ ₹2,896",
  },
];

export const PopularRoutes = () => (
  <section
    id="routes"
    className="relative overflow-hidden bg-ed-parchment py-[clamp(4rem,8vw,8rem)]"
  >
    <GlowBlobs />
    <div className="relative mx-auto w-full max-w-[1280px] px-6">
      <SectionHeading
        eyebrow="Popular Corridors"
        title="Routes our riders return to"
        sub="Handpicked corridors served daily by verified GenZRides chauffeurs — with fares quoted before you confirm."
      />

      <Reveal>
        <Swiper
          modules={[Autoplay, Pagination]}
          autoplay={{
            delay: 3200,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          pagination={{ clickable: true }}
          loop
          spaceBetween={16}
          slidesPerView={1}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
            1280: { slidesPerView: 4 },
          }}
          className="ed-swiper routes-swiper !pb-10 !pt-2"
        >
          {ROUTES.map((r) => (
            <SwiperSlide key={`${r.from}-${r.to}`} className="h-auto">
              <Motion.div
                {...cardHover}
                className="group relative flex h-full flex-col overflow-hidden rounded-[8px] border border-ed-rule bg-white transition-colors duration-200 hover:border-ed-ink-soft/50"
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={r.img}
                    alt={`${r.from} to ${r.to}`}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ed-ink/55 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-ed-ink/55 px-2.5 py-1 font-editorial-mono text-[9px] font-medium uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                    <RouteIcon size={10} /> {r.tag}
                  </span>
                </div>
                <div className="relative flex flex-1 flex-col p-5">
                  <p className="flex items-center gap-1 font-editorial-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ed-wine">
                    <MapPin size={11} />
                    {r.from}
                    <ArrowRight size={11} className="text-ed-ink-soft/40" />
                    {r.to}
                  </p>
                  <h3 className="mt-1.5 font-editorial text-[19px] font-bold leading-tight text-ed-ink">
                    {r.from} → {r.to}
                  </h3>
                  <p className="mt-1.5 flex-1 font-editorial-body text-[13px] leading-[1.6] text-ed-ink-soft/80 line-clamp-2">
                    {r.note}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-[4px] border border-ed-rule bg-ed-parchment px-2 py-1 font-editorial-mono text-[10px] font-medium text-ed-ink">
                      <Wallet size={10} /> {r.fare}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-[4px] border border-ed-rule px-2 py-1 font-editorial-mono text-[10px] text-ed-ink-soft/70">
                      <RouteIcon size={10} /> {r.distance}
                    </span>
                  </div>
                  <div className="mt-4 flex gap-2 border-t border-ed-rule pt-4">
                    <Link
                      to={`/routes/${slugOf(r.from, r.to)}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[6px] border border-ed-ink-soft px-3 py-2 font-editorial-body text-[12px] font-bold text-ed-ink transition-colors duration-200 hover:bg-ed-parchment"
                    >
                      <Eye size={12} /> Details
                    </Link>
                    <Link
                      to="/booking"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[6px] bg-ed-ink px-3 py-2 font-editorial-body text-[12px] font-bold text-white transition-colors duration-200 hover:bg-ed-wine"
                    >
                      Book
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </Motion.div>
            </SwiperSlide>
          ))}
        </Swiper>
      </Reveal>

      <Reveal delay={0.15} className="mt-8">
        <FareNotes variant="editorial" />
      </Reveal>
    </div>
  </section>
);

const SERVICES = [
  {
    icon: Building2,
    title: "City Rides",
    desc: "Swift pickups across town with live tracking and upfront fares — day or night.",
  },
  {
    icon: Plane,
    title: "Airport Transfers",
    desc: "Flight-synced pickups, meet-and-greet service and zero waiting-time stress.",
  },
  {
    icon: Mountain,
    title: "Outstation",
    desc: "Intercity escapes in road-trip-ready cars driven by highway experts.",
  },
  {
    icon: KeyRound,
    title: "Rentals",
    desc: "Hourly chauffeur packs for shopping, weddings and full-day itineraries.",
  },
];

const SERVICE_SPANS = [
  "lg:col-span-7",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-7",
];

export const Services = () => (
  <section className="relative overflow-hidden bg-ed-parchment py-[clamp(4rem,8vw,8rem)]">
    <div className="relative mx-auto w-full max-w-[1280px] px-6">
      <SectionHeading
        eyebrow="What we do"
        title="One booking desk for every kind of trip"
        sub="From daily commutes to once-in-a-lifetime road trips — pick the service, and we handle the route, the car and the driver."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
        {SERVICES.map((s, i) => (
          <Reveal
            key={s.title}
            delay={i * 0.06}
            className={SERVICE_SPANS[i]}
          >
            <Motion.div
              {...cardHover}
              className="flex h-full flex-col rounded-[8px] border border-ed-rule bg-white p-7 transition-colors duration-200 hover:border-ed-ink-soft/50"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
                  <s.icon size={22} className="text-ed-navy" />
                </div>
                <span className="font-editorial-mono text-[10px] uppercase tracking-[0.2em] text-ed-ink-soft/40">
                  0{i + 1}
                </span>
              </div>
              <h3 className="mt-5 font-editorial text-xl font-bold text-ed-ink">
                {s.title}
              </h3>
              <p className="mt-2 flex-1 font-editorial-body text-[14px] leading-[1.7] text-ed-ink-soft/80">
                {s.desc}
              </p>
              <Link
                to="/booking"
                className="mt-5 inline-flex items-center gap-1.5 font-editorial-body text-sm font-bold text-ed-wine transition-colors duration-200 hover:text-ed-ink"
              >
                Book now <ArrowRight size={15} />
              </Link>
            </Motion.div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
